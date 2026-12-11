import {
  DEFAULT_CHANNELS,
  DEFAULT_FX,
  DEFAULT_RAGAS,
  DEFAULT_TANPURA_1,
  DEFAULT_TANPURA_2,
  SWARAS,
  TAALS,
  TANPURA_TUNINGS,
  getSaFrequency,
  getSwaraFrequency
} from '../data/musicTheory';
import type {
  BolType,
  FxState,
  InstrumentChannelState,
  InstrumentId,
  PitchReading,
  RagaDef,
  TaalDef,
  TanpuraConfig
} from '../types/studio';
import { detectPitch } from './pitchDetector';
import { audioBufferToWavBlob } from './wavEncoder';

export interface EngineCallbacks {
  onBeat?: (matraIndex: number, cycleCount: number, effectiveBpm: number) => void;
  onTanpuraPluck?: (which: 1 | 2, stringIndex: number) => void;
  onSwarmandalPluck?: (stringIndex: number) => void;
  onPitch?: (reading: PitchReading | null, micRms: number, musicRms: number) => void;
  onRecordingState?: (
    isRecording: boolean,
    url: string | null,
    durationSec: number,
    wavUrl: string | null,
    mimeExt: string
  ) => void;
}

interface ChannelNodes {
  gain: GainNode;
  pan: StereoPannerNode;
}

export class RiyaazEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private eqLow: BiquadFilterNode | null = null;
  private eqMid: BiquadFilterNode | null = null;
  private eqHigh: BiquadFilterNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private musicAnalyser: AnalyserNode | null = null;
  private musicTimeDomain: Float32Array<ArrayBuffer> = new Float32Array(1024);

  private channelNodes: Partial<Record<InstrumentId, ChannelNodes>> = {};
  private harmoniumVoices: Map<number, { stop: () => void }> = new Map();

  // Scheduling & Musical State
  private isPlaying = false;
  private schedulerTimer: number | null = null;
  private nextBeatTime = 0;
  private currentMatra = 0;
  private cycleCount = 0;
  private lehraStep = 0;

  private nextTanpura1Time = 0;
  private tanpura1StringIdx = 0;
  private nextTanpura2Time = 0;
  private tanpura2StringIdx = 0;
  private nextSwarmandalSweepTime = 0;

  // Musical Parameters
  private pitchIndex = 1;
  private octaveShift: -1 | 0 | 1 = 0;
  private fineCents = 0;
  private a4Freq = 440;
  private bpm = 120;
  private raga: RagaDef = DEFAULT_RAGAS[0];
  private taal: TaalDef = TAALS[0];
  private shrutiOffsets: Record<number, number> = {};
  private channels: Record<InstrumentId, InstrumentChannelState> = structuredClone(DEFAULT_CHANNELS);
  private tanpura1: TanpuraConfig = { ...DEFAULT_TANPURA_1 };
  private tanpura2: TanpuraConfig = { ...DEFAULT_TANPURA_2 };
  private fx: FxState = { ...DEFAULT_FX };
  private rampConfig = { enabled: false, increasePct: 5, everyCycles: 4, tillBpm: 180 };
  private autoLehra = true;
  private harmoniumOctave: -1 | 0 | 1 = 0;

  // Mic, Pitch Detection & Recording
  private micStream: MediaStream | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;
  private micAnalyser: AnalyserNode | null = null;
  private micBuffer: Float32Array<ArrayBuffer> = new Float32Array(2048);
  private micMonitorGain: GainNode | null = null;
  private recDest: MediaStreamAudioDestinationNode | null = null;
  private recMusicGain: GainNode | null = null;
  private recMicGain: GainNode | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private recordStartTime = 0;
  private pitchRafId: number | null = null;
  private meterTimerId: number | null = null;
  private micEnabled = false;
  private isRecording = false;
  private currentBlobUrl: string | null = null;
  private currentWavUrl: string | null = null;
  private currentBlobExt = 'webm';

  private callbacks: EngineCallbacks = {};

  public setCallbacks(cb: EngineCallbacks) {
    this.callbacks = cb;
  }

  public getSaHz(): number {
    return getSaFrequency(this.pitchIndex, this.octaveShift, this.fineCents, this.a4Freq);
  }

  private ensureContext(): AudioContext {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    this.ctx = ctx;

    // Master chain: Channels -> MasterGain -> 3-Band EQ -> Dry + Reverb -> Compressor -> Destination
    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.92;

    this.eqLow = ctx.createBiquadFilter();
    this.eqLow.type = 'lowshelf';
    this.eqLow.frequency.value = 180;

    this.eqMid = ctx.createBiquadFilter();
    this.eqMid.type = 'peaking';
    this.eqMid.frequency.value = 1050;
    this.eqMid.Q.value = 0.9;

    this.eqHigh = ctx.createBiquadFilter();
    this.eqHigh.type = 'highshelf';
    this.eqHigh.frequency.value = 4200;

    this.dryGain = ctx.createGain();
    this.wetGain = ctx.createGain();
    this.convolver = ctx.createConvolver();
    this.rebuildReverbImpulse();

    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -10;
    this.compressor.knee.value = 12;
    this.compressor.ratio.value = 3;
    this.compressor.attack.value = 0.004;
    this.compressor.release.value = 0.18;

    this.musicAnalyser = ctx.createAnalyser();
    this.musicAnalyser.fftSize = 1024;
    this.musicTimeDomain = new Float32Array(this.musicAnalyser.fftSize);

    this.recDest = ctx.createMediaStreamDestination();
    this.recMusicGain = ctx.createGain();
    this.recMusicGain.gain.value = 0.85;
    this.recMicGain = ctx.createGain();
    this.recMicGain.gain.value = 0.9;
    this.micMonitorGain = ctx.createGain();
    this.micMonitorGain.gain.value = 0; // avoid speaker feedback by default

    this.masterGain.connect(this.eqLow);
    this.eqLow.connect(this.eqMid);
    this.eqMid.connect(this.eqHigh);

    this.eqHigh.connect(this.dryGain);
    this.eqHigh.connect(this.convolver);
    this.convolver.connect(this.wetGain);

    this.dryGain.connect(this.compressor);
    this.wetGain.connect(this.compressor);

    this.compressor.connect(this.musicAnalyser);
    this.musicAnalyser.connect(ctx.destination);
    this.compressor.connect(this.recMusicGain);
    this.recMusicGain.connect(this.recDest);

    // Create channel busses
    (Object.keys(this.channels) as InstrumentId[]).forEach((id) => {
      const ch = this.channels[id];
      const gain = ctx.createGain();
      const pan = ctx.createStereoPanner();
      gain.gain.value = ch.muted ? 0 : ch.volume;
      pan.pan.value = ch.pan;
      gain.connect(pan);
      pan.connect(this.masterGain!);
      this.channelNodes[id] = { gain, pan };
    });

    this.applyFx(this.fx);
    return ctx;
  }

  private rebuildReverbImpulse() {
    if (!this.ctx || !this.convolver) return;
    const rate = this.ctx.sampleRate;
    const duration = 0.4 + this.fx.reverbRoom * 2.4;
    const length = Math.floor(rate * duration);
    const impulse = this.ctx.createBuffer(2, length, rate);
    const L = impulse.getChannelData(0);
    const R = impulse.getChannelData(1);
    const width = this.fx.reverbWidth;

    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, 2.2);
      const nL = (Math.random() * 2 - 1) * env;
      const nR = (Math.random() * 2 - 1) * env;
      // Blend mono/stereo according to width
      L[i] = nL * (0.5 + 0.5 * width) + nR * (0.5 - 0.5 * width);
      R[i] = nR * (0.5 + 0.5 * width) + nL * (0.5 - 0.5 * width);
    }
    this.convolver.buffer = impulse;
  }

  public updateMusicalParams(params: {
    pitchIndex: number;
    octaveShift: -1 | 0 | 1;
    fineCents: number;
    a4Freq: number;
    bpm: number;
    raga: RagaDef;
    taal: TaalDef;
    shrutiOffsets: Record<number, number>;
    tanpura1: TanpuraConfig;
    tanpura2: TanpuraConfig;
    ramp: { enabled: boolean; increasePct: number; everyCycles: number; tillBpm: number };
    autoLehra?: boolean;
    harmoniumOctave?: -1 | 0 | 1;
  }) {
    this.pitchIndex = params.pitchIndex;
    this.octaveShift = params.octaveShift;
    this.fineCents = params.fineCents;
    this.a4Freq = params.a4Freq;
    this.bpm = params.bpm;
    this.raga = params.raga;
    if (this.taal.id !== params.taal.id) {
      this.currentMatra = 0;
      this.cycleCount = 0;
    }
    this.taal = params.taal;
    this.shrutiOffsets = params.shrutiOffsets;
    this.tanpura1 = params.tanpura1;
    this.tanpura2 = params.tanpura2;
    this.rampConfig = params.ramp;
    if (params.autoLehra !== undefined) this.autoLehra = params.autoLehra;
    if (params.harmoniumOctave !== undefined) this.harmoniumOctave = params.harmoniumOctave;
  }

  public updateChannels(channels: Record<InstrumentId, InstrumentChannelState>) {
    this.channels = channels;
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    (Object.keys(channels) as InstrumentId[]).forEach((id) => {
      const node = this.channelNodes[id];
      const ch = channels[id];
      if (!node) return;
      const targetVol = ch.muted ? 0 : ch.volume;
      node.gain.gain.setTargetAtTime(targetVol, now, 0.02);
      node.pan.pan.setTargetAtTime(ch.pan, now, 0.02);
    });
  }

  public applyFx(nextFx: FxState) {
    const roomChanged =
      Math.abs(nextFx.reverbRoom - this.fx.reverbRoom) > 0.02 ||
      Math.abs(nextFx.reverbWidth - this.fx.reverbWidth) > 0.02;
    this.fx = { ...nextFx };
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.eqLow?.gain.setTargetAtTime(nextFx.eqLow, now, 0.03);
    this.eqMid?.gain.setTargetAtTime(nextFx.eqMid, now, 0.03);
    this.eqHigh?.gain.setTargetAtTime(nextFx.eqHigh, now, 0.03);
    this.dryGain?.gain.setTargetAtTime(nextFx.reverbDry, now, 0.03);
    this.wetGain?.gain.setTargetAtTime(nextFx.reverbWet, now, 0.03);
    if (roomChanged) {
      this.rebuildReverbImpulse();
    }
  }

  public start() {
    const ctx = this.ensureContext();
    if (this.isPlaying) return;
    this.isPlaying = true;
    const now = ctx.currentTime + 0.05;
    this.currentMatra = 0;
    this.cycleCount = 0;
    this.lehraStep = 0;
    this.nextBeatTime = now;
    this.nextTanpura1Time = now;
    this.tanpura1StringIdx = 0;
    this.nextTanpura2Time = now + 0.35;
    this.tanpura2StringIdx = 0;
    this.nextSwarmandalSweepTime = now + 0.8;

    this.schedulerTimer = window.setInterval(() => this.scheduleLoop(), 25);
    this.ensureMeterLoop();
  }

  public stop() {
    this.isPlaying = false;
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (!this.isRecording && !this.micEnabled && this.meterTimerId !== null) {
      clearInterval(this.meterTimerId);
      this.meterTimerId = null;
    }
    this.stopAllHarmoniumKeys();
  }

  private ensureMeterLoop() {
    if (this.meterTimerId !== null) return;
    this.meterTimerId = window.setInterval(() => {
      if (!this.micEnabled && (this.isPlaying || this.isRecording)) {
        this.callbacks.onPitch?.(null, 0, this.readMusicRms());
      }
    }, 75);
  }

  private scheduleLoop() {
    if (!this.ctx || !this.isPlaying) return;
    const lookahead = 0.14;
    const now = this.ctx.currentTime;

    // 1. Schedule Taal beats (Tabla, Manjeera, Harmonium Lehra)
    while (this.nextBeatTime < now + lookahead) {
      const matraIdx = this.currentMatra;
      const beat = this.taal.beats[matraIdx];
      const beatTime = this.nextBeatTime;
      const cycleAtBeat = this.cycleCount + 1;
      const currentBpm = this.bpm;

      if (this.channels.tabla.enabled && !this.channels.tabla.muted && beat) {
        this.triggerTablaBol(beat.bol, beatTime, beat.marker === 'sam' ? 1.0 : 0.82);
      }

      if (this.channels.manjeera.enabled && !this.channels.manjeera.muted && beat) {
        if (beat.marker === 'sam') {
          this.triggerManjeera(beatTime, 1.0);
        } else if (beat.marker === 'tali') {
          this.triggerManjeera(beatTime, 0.65);
        } else if (beat.marker === 'khali') {
          this.triggerManjeera(beatTime, 0.35);
        } else if (this.taal.matras <= 8 && matraIdx % 2 === 0) {
          this.triggerManjeera(beatTime, 0.25);
        }
      }

      if (this.autoLehra && this.channels.harmonium.enabled && !this.channels.harmonium.muted) {
        const scale = this.raga.aroha.length > 0 ? this.raga.aroha : this.raga.swaras;
        const noteSemis = scale[this.lehraStep % scale.length];
        const beatSec = 60 / Math.max(24, currentBpm);
        this.triggerHarmoniumAutoNote(noteSemis, beatTime, beatSec * 0.88);
        this.lehraStep++;
      }

      const delayMs = Math.max(0, (beatTime - now) * 1000);
      window.setTimeout(() => {
        if (this.isPlaying) {
          this.callbacks.onBeat?.(matraIdx, cycleAtBeat, currentBpm);
        }
      }, delayMs);

      const secondsPerBeat = 60 / Math.max(24, this.bpm);
      this.nextBeatTime += secondsPerBeat;
      this.currentMatra++;
      if (this.currentMatra >= this.taal.matras) {
        this.currentMatra = 0;
        this.cycleCount++;
        // Progressive tempo ramp
        if (
          this.rampConfig.enabled &&
          this.rampConfig.everyCycles > 0 &&
          this.cycleCount % this.rampConfig.everyCycles === 0 &&
          this.bpm < this.rampConfig.tillBpm
        ) {
          const next = Math.min(
            this.rampConfig.tillBpm,
            Math.round(this.bpm * (1 + this.rampConfig.increasePct / 100))
          );
          if (next > this.bpm) {
            this.bpm = next;
          }
        }
      }
    }

    // 2. Schedule Tanpura 1
    if (this.channels.tanpura1.enabled && !this.channels.tanpura1.muted) {
      while (this.nextTanpura1Time < now + lookahead) {
        const idx = this.tanpura1StringIdx;
        this.triggerTanpuraString(1, this.tanpura1, idx, this.nextTanpura1Time);
        const tuning = TANPURA_TUNINGS[this.tanpura1.tuning];
        const nStrings = tuning.intervalsSemis.length;
        const stepDur = this.tanpura1.cycleSeconds / (nStrings + 0.45);
        // Traditional tanpura phrasing pauses slightly after the last string
        const gap = idx === 0 ? stepDur * 1.45 : stepDur;
        this.nextTanpura1Time += gap;
        this.tanpura1StringIdx = (idx + 1) % nStrings;
      }
    } else {
      this.nextTanpura1Time = Math.max(this.nextTanpura1Time, now);
    }

    // 3. Schedule Tanpura 2
    if (this.channels.tanpura2.enabled && !this.channels.tanpura2.muted) {
      while (this.nextTanpura2Time < now + lookahead) {
        const idx = this.tanpura2StringIdx;
        this.triggerTanpuraString(2, this.tanpura2, idx, this.nextTanpura2Time);
        const tuning = TANPURA_TUNINGS[this.tanpura2.tuning];
        const nStrings = tuning.intervalsSemis.length;
        const stepDur = this.tanpura2.cycleSeconds / (nStrings + 0.45);
        const gap = idx === 0 ? stepDur * 1.45 : stepDur;
        this.nextTanpura2Time += gap;
        this.tanpura2StringIdx = (idx + 1) % nStrings;
      }
    } else {
      this.nextTanpura2Time = Math.max(this.nextTanpura2Time, now + 0.25);
    }

    // 4. Schedule Swarmandal ambient raga sweep
    if (this.channels.swarmandal.enabled && !this.channels.swarmandal.muted) {
      while (this.nextSwarmandalSweepTime < now + lookahead) {
        this.triggerSwarmandalSweep(this.nextSwarmandalSweepTime);
        const cycleDuration = Math.max(4, (60 / Math.max(30, this.bpm)) * Math.min(8, this.taal.matras));
        this.nextSwarmandalSweepTime += cycleDuration;
      }
    } else {
      this.nextSwarmandalSweepTime = Math.max(this.nextSwarmandalSweepTime, now + 0.5);
    }
  }

  /** Rich Jawari-modeled Tanpura string pluck */
  private triggerTanpuraString(
    which: 1 | 2,
    cfg: TanpuraConfig,
    stringIdx: number,
    when: number
  ) {
    const ctx = this.ctx;
    const dest = this.channelNodes[which === 1 ? 'tanpura1' : 'tanpura2']?.gain;
    if (!ctx || !dest) return;

    const tuning = TANPURA_TUNINGS[cfg.tuning];
    const semi = tuning.intervalsSemis[stringIdx] ?? 0;
    let saHz = this.getSaHz();
    if (cfg.timbre === 'female') saHz *= 1.5; // higher natural female timbre register if preferred
    if (cfg.timbre === 'kharaj') saHz *= 0.75;
    const baseFreq = getSwaraFrequency(saHz, semi, this.shrutiOffsets);

    const stringGain = cfg.stringGains[stringIdx] ?? 0.85;
    const sustainDur = Math.max(2.6, cfg.cycleSeconds * 0.95) * (0.7 + this.fx.envSustain * 0.5);
    const attack = Math.max(0.012, this.fx.envAttack * 0.8);

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, when);
    voiceGain.gain.linearRampToValueAtTime(0.28 * stringGain, when + attack);
    voiceGain.gain.exponentialRampToValueAtTime(0.08 * stringGain, when + sustainDur * 0.45);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, when + sustainDur);

    // Jawari resonant formant filter that blooms subtly after pluck (characteristic tanpura overtone bloom)
    const jawariFilter = ctx.createBiquadFilter();
    jawariFilter.type = 'bandpass';
    jawariFilter.Q.value = 1.4;
    const startCut = baseFreq * (2.2 + cfg.jawari * 2.5);
    const bloomCut = baseFreq * (5.2 + cfg.jawari * 4.5);
    jawariFilter.frequency.setValueAtTime(startCut, when);
    jawariFilter.frequency.linearRampToValueAtTime(bloomCut, when + 0.45);
    jawariFilter.frequency.exponentialRampToValueAtTime(baseFreq * 2.5, when + sustainDur);

    // Fundamental + harmonic buzz oscillators
    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(baseFreq, when);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(baseFreq * 2, when);
    osc2.detune.setValueAtTime(2.5, when);

    const subGain = ctx.createGain();
    subGain.gain.value = 0.55;

    const fundFilter = ctx.createBiquadFilter();
    fundFilter.type = 'lowpass';
    fundFilter.frequency.setValueAtTime(baseFreq * 6, when);

    osc1.connect(jawariFilter);
    osc2.connect(subGain);
    subGain.connect(fundFilter);

    jawariFilter.connect(voiceGain);
    fundFilter.connect(voiceGain);
    voiceGain.connect(dest);

    osc1.start(when);
    osc2.start(when);
    osc1.stop(when + sustainDur + 0.05);
    osc2.stop(when + sustainDur + 0.05);

    const delayMs = Math.max(0, (when - ctx.currentTime) * 1000);
    window.setTimeout(() => {
      if (this.isPlaying) this.callbacks.onTanpuraPluck?.(which, stringIdx);
    }, delayMs);
  }

  /** Synthesized Dayan & Bayan Tabla Bols */
  public triggerTablaBol(bol: BolType, when?: number, intensity = 0.85) {
    const ctx = this.ensureContext();
    const dest = this.channelNodes.tabla?.gain;
    if (!dest) return;
    const t = when ?? ctx.currentTime + 0.01;
    const saHz = this.getSaHz();
    // Dayan typically tuned to Sa in the mid octave (2x SaHz if low)
    const dayanHz = saHz < 190 ? saHz * 2 : saHz;

    const hasBayan = bol === 'Dha' || bol === 'Dhin' || bol === 'Ge';
    const hasOpenDayan = bol === 'Dha' || bol === 'Na' || bol === 'Ta';
    const hasSyahiRing = bol === 'Dhin' || bol === 'Tin' || bol === 'Tun';
    const isPercussiveStroke = bol === 'Ke' || bol === 'Ti' || bol === 'Ra' || bol === 'Ki' || bol === 'Kat';

    // Bayan (left bass drum with pitch glide)
    if (hasBayan) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const startF = bol === 'Ge' ? 128 : 118;
      const endF = bol === 'Dhin' ? 76 : 84;
      osc.frequency.setValueAtTime(startF, t);
      osc.frequency.exponentialRampToValueAtTime(endF, t + 0.09);
      osc.frequency.exponentialRampToValueAtTime(62, t + 0.38);

      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.65 * intensity, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);

      osc.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + 0.45);
    }

    // Open Dayan (Na / Ta / Dha)
    if (hasOpenDayan) {
      const osc = ctx.createOscillator();
      const over = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(dayanHz * 1.03, t);
      osc.frequency.exponentialRampToValueAtTime(dayanHz, t + 0.025);

      over.type = 'sine';
      over.frequency.setValueAtTime(dayanHz * 2.01, t);

      const overGain = ctx.createGain();
      overGain.gain.value = 0.4;

      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.45 * intensity, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);

      osc.connect(g);
      over.connect(overGain);
      overGain.connect(g);
      g.connect(dest);
      osc.start(t);
      over.start(t);
      osc.stop(t + 0.36);
      over.stop(t + 0.36);
    }

    // Syahi resonant center (Dhin / Tin / Tun)
    if (hasSyahiRing) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const targetHz = bol === 'Tun' ? dayanHz * 1.125 : dayanHz;
      osc.frequency.setValueAtTime(targetHz * 1.04, t);
      osc.frequency.exponentialRampToValueAtTime(targetHz, t + 0.03);

      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.36 * intensity, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);

      osc.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + 0.4);
    }

    // Crisp transient finger strike (all bols, especially Ke / Ti / Ra / Kat)
    const noiseLen = Math.floor(ctx.sampleRate * (isPercussiveStroke ? 0.065 : 0.035));
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (noiseLen * 0.28));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = isPercussiveStroke ? 1600 : 2800;
    bp.Q.value = 1.6;
    const ng = ctx.createGain();
    ng.gain.value = (isPercussiveStroke ? 0.48 : 0.22) * intensity;

    noise.connect(bp);
    bp.connect(ng);
    ng.connect(dest);
    noise.start(t);
  }

  /** Manjeera metallic bell chime */
  public triggerManjeera(when?: number, intensity = 0.7) {
    const ctx = this.ensureContext();
    const dest = this.channelNodes.manjeera?.gain;
    if (!dest) return;
    const t = when ?? ctx.currentTime + 0.01;
    const base = 2480;
    const ratios = [1, 2.02, 2.98, 4.12];

    ratios.forEach((r, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base * r, t);
      const amp = (0.18 / (idx + 1)) * intensity;
      const dur = 0.28 - idx * 0.04;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(amp, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    });
  }

  /** Harmonium automatic Lehra note */
  private triggerHarmoniumAutoNote(semitoneOffset: number, when: number, duration: number) {
    const ctx = this.ctx;
    const dest = this.channelNodes.harmonium?.gain;
    if (!ctx || !dest) return;
    const saHz = this.getSaHz() * 2;
    const freq = getSwaraFrequency(saHz, semitoneOffset, this.shrutiOffsets);
    this.spawnHarmoniumVoice(freq, when, duration, dest);
  }

  /** Interactive Harmonium key down/up */
  public noteOnHarmonium(semitoneOffset: number) {
    const ctx = this.ensureContext();
    const dest = this.channelNodes.harmonium?.gain;
    if (!dest) return;
    if (this.harmoniumVoices.has(semitoneOffset)) return;
    const saHz = this.getSaHz() * 2 * Math.pow(2, this.harmoniumOctave);
    const freq = getSwaraFrequency(saHz, semitoneOffset, this.shrutiOffsets);
    const voice = this.spawnHarmoniumSustainedVoice(freq, ctx.currentTime, dest);
    this.harmoniumVoices.set(semitoneOffset, voice);
  }

  public noteOffHarmonium(semitoneOffset: number) {
    const v = this.harmoniumVoices.get(semitoneOffset);
    if (v) {
      v.stop();
      this.harmoniumVoices.delete(semitoneOffset);
    }
  }

  public stopAllHarmoniumKeys() {
    this.harmoniumVoices.forEach((v) => v.stop());
    this.harmoniumVoices.clear();
  }

  private spawnHarmoniumVoice(freq: number, when: number, duration: number, dest: AudioNode) {
    const ctx = this.ctx!;
    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    oscA.type = 'sawtooth';
    oscB.type = 'sawtooth';
    oscA.frequency.setValueAtTime(freq, when);
    oscB.frequency.setValueAtTime(freq, when);
    oscB.detune.setValueAtTime(6, when); // double-reed warmth

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(4500, freq * 5.2), when);

    const g = ctx.createGain();
    const atk = Math.max(0.015, this.fx.envAttack);
    const rel = Math.min(0.35, this.fx.envRelease * 0.5);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.16, when + atk);
    g.gain.setValueAtTime(0.14 * this.fx.envSustain, when + Math.max(atk, duration - rel));
    g.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    oscA.connect(lp);
    oscB.connect(lp);
    lp.connect(g);
    g.connect(dest);
    oscA.start(when);
    oscB.start(when);
    oscA.stop(when + duration + 0.03);
    oscB.stop(when + duration + 0.03);
  }

  private spawnHarmoniumSustainedVoice(freq: number, when: number, dest: AudioNode) {
    const ctx = this.ctx!;
    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    oscA.type = 'sawtooth';
    oscB.type = 'sawtooth';
    oscA.frequency.setValueAtTime(freq, when);
    oscB.frequency.setValueAtTime(freq, when);
    oscB.detune.setValueAtTime(6, when);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(4800, freq * 5.5), when);

    const g = ctx.createGain();
    const atk = Math.max(0.015, this.fx.envAttack);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.2, when + atk);

    oscA.connect(lp);
    oscB.connect(lp);
    lp.connect(g);
    g.connect(dest);
    oscA.start(when);
    oscB.start(when);

    return {
      stop: () => {
        const t = ctx.currentTime;
        const rel = Math.max(0.06, this.fx.envRelease * 0.35);
        g.gain.cancelScheduledValues(t);
        g.gain.setValueAtTime(Math.max(0.001, g.gain.value), t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + rel);
        oscA.stop(t + rel + 0.03);
        oscB.stop(t + rel + 0.03);
      }
    };
  }

  /** Build the 15 Swarmandal string semitones tuned to the active Raga */
  public getSwarmandalStrings(): { label: string; semitone: number }[] {
    const swaras = this.raga.swaras.length > 0 ? this.raga.swaras : [0, 2, 4, 7, 9];
    const pool: { label: string; semitone: number }[] = [];
    for (let oct = 0; oct <= 2; oct++) {
      for (const s of swaras) {
        const def = SWARAS[s];
        const semi = s + oct * 12;
        if (pool.length < 15) {
          const suffix = oct === 0 ? '' : oct === 1 ? "'" : "''";
          pool.push({ label: `${def.short}${suffix}`, semitone: semi });
        }
      }
    }
    return pool;
  }

  /** Pluck a single Swarmandal string */
  public pluckSwarmandal(stringIndex: number, when?: number) {
    const ctx = this.ensureContext();
    const dest = this.channelNodes.swarmandal?.gain;
    if (!dest) return;
    const strings = this.getSwarmandalStrings();
    const item = strings[stringIndex];
    if (!item) return;

    const t = when ?? ctx.currentTime + 0.005;
    const saHz = this.getSaHz() * 1.5;
    const freq = getSwaraFrequency(saHz, item.semitone, this.shrutiOffsets);

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq * 2, t);

    const hp = ctx.createBiquadFilter();
    hp.type = 'lowpass';
    hp.frequency.setValueAtTime(Math.min(8000, freq * 7), t);
    hp.frequency.exponentialRampToValueAtTime(freq * 2.2, t + 1.6);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);

    osc1.connect(hp);
    osc2.connect(hp);
    hp.connect(g);
    g.connect(dest);
    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + 2.25);
    osc2.stop(t + 2.25);

    const delayMs = Math.max(0, (t - ctx.currentTime) * 1000);
    window.setTimeout(() => {
      this.callbacks.onSwarmandalPluck?.(stringIndex);
    }, delayMs);
  }

  public triggerSwarmandalSweep(when?: number) {
    const ctx = this.ensureContext();
    const start = when ?? ctx.currentTime + 0.01;
    const strings = this.getSwarmandalStrings();
    strings.forEach((_, idx) => {
      this.pluckSwarmandal(idx, start + idx * 0.065);
    });
  }

  /** Enable/disable live microphone for Pitch Meter & Recording */
  public async toggleMicrophone(enable: boolean): Promise<{ ok: boolean; error?: string }> {
    if (!enable) {
      this.micEnabled = false;
      if (this.pitchRafId !== null) {
        cancelAnimationFrame(this.pitchRafId);
        this.pitchRafId = null;
      }
      this.micSource?.disconnect();
      this.micStream?.getTracks().forEach((tr) => tr.stop());
      this.micStream = null;
      this.micSource = null;
      this.micAnalyser = null;
      this.callbacks.onPitch?.(null, 0, this.readMusicRms());
      return { ok: true };
    }

    try {
      const ctx = this.ensureContext();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false
        }
      });
      this.micStream = stream;
      this.micSource = ctx.createMediaStreamSource(stream);
      this.micAnalyser = ctx.createAnalyser();
      this.micAnalyser.fftSize = 2048;
      this.micBuffer = new Float32Array(this.micAnalyser.fftSize);

      this.micSource.connect(this.micAnalyser);
      if (this.recMicGain) {
        this.micSource.connect(this.recMicGain);
        if (this.recDest) this.recMicGain.connect(this.recDest);
      }
      if (this.micMonitorGain) {
        this.micSource.connect(this.micMonitorGain);
        this.micMonitorGain.connect(ctx.destination);
      }

      this.micEnabled = true;
      this.startPitchLoop();
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Microphone access denied or unavailable.'
      };
    }
  }

  private readMusicRms(): number {
    if (!this.musicAnalyser) return 0;
    this.musicAnalyser.getFloatTimeDomainData(this.musicTimeDomain);
    let sum = 0;
    for (let i = 0; i < this.musicTimeDomain.length; i++) {
      sum += this.musicTimeDomain[i] * this.musicTimeDomain[i];
    }
    return Math.sqrt(sum / this.musicTimeDomain.length);
  }

  private startPitchLoop() {
    const tick = () => {
      if (!this.micEnabled || !this.micAnalyser || !this.ctx) return;
      this.micAnalyser.getFloatTimeDomainData(this.micBuffer);
      const { reading, rms } = detectPitch(
        this.micBuffer,
        this.ctx.sampleRate,
        this.getSaHz(),
        this.raga,
        this.shrutiOffsets
      );
      this.callbacks.onPitch?.(reading, rms, this.readMusicRms());
      this.pitchRafId = requestAnimationFrame(tick);
    };
    this.pitchRafId = requestAnimationFrame(tick);
  }

  public setRecordingMix(micLevel: number, musicLevel: number) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.recMicGain?.gain.setTargetAtTime(micLevel, now, 0.02);
    this.recMusicGain?.gain.setTargetAtTime(musicLevel, now, 0.02);
  }

  public async startRecording(): Promise<{ ok: boolean; error?: string }> {
    const ctx = this.ensureContext();
    if (!this.recDest) return { ok: false, error: 'Audio bus not initialized.' };
    if (this.isRecording) return { ok: true };

    if (!this.micEnabled) {
      // Optionally continue recording accompaniment even if mic is off/unavailable
      await this.toggleMicrophone(true);
    }

    if (typeof MediaRecorder === 'undefined') {
      return { ok: false, error: 'MediaRecorder is not supported in this browser.' };
    }

    try {
      this.recordedChunks = [];
      const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/aac'];
      const chosenMime = candidates.find((m) => MediaRecorder.isTypeSupported(m));
      this.currentBlobExt = chosenMime?.includes('mp4') || chosenMime?.includes('aac') ? 'm4a' : 'webm';
      this.mediaRecorder = chosenMime
        ? new MediaRecorder(this.recDest.stream, { mimeType: chosenMime })
        : new MediaRecorder(this.recDest.stream);

      this.mediaRecorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) this.recordedChunks.push(ev.data);
      };
      this.mediaRecorder.onstop = () => {
        const blobType = chosenMime || this.recordedChunks[0]?.type || 'audio/webm';
        const blob = new Blob(this.recordedChunks, { type: blobType });
        if (this.currentBlobUrl) URL.revokeObjectURL(this.currentBlobUrl);
        if (this.currentWavUrl) URL.revokeObjectURL(this.currentWavUrl);
        this.currentBlobUrl = URL.createObjectURL(blob);
        this.currentWavUrl = null;
        const dur = Math.max(0.5, Math.round((ctx.currentTime - this.recordStartTime) * 10) / 10);
        this.isRecording = false;
        this.callbacks.onRecordingState?.(false, this.currentBlobUrl, dur, null, this.currentBlobExt);

        // Decode & build lossless 16-bit WAV asynchronously
        void blob
          .arrayBuffer()
          .then((buf) => ctx.decodeAudioData(buf))
          .then((audioBuf) => {
            const wavBlob = audioBufferToWavBlob(audioBuf);
            this.currentWavUrl = URL.createObjectURL(wavBlob);
            this.callbacks.onRecordingState?.(
              false,
              this.currentBlobUrl,
              dur,
              this.currentWavUrl,
              this.currentBlobExt
            );
          })
          .catch(() => {
            // keep native blob URL if browser cannot decode its own MediaRecorder container
          });
      };

      this.recordStartTime = ctx.currentTime;
      this.isRecording = true;
      this.ensureMeterLoop();
      this.mediaRecorder.start(250);
      this.callbacks.onRecordingState?.(true, this.currentBlobUrl, 0, this.currentWavUrl, this.currentBlobExt);
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Unable to start recording.'
      };
    }
  }

  public stopRecording() {
    if (this.mediaRecorder && this.isRecording) {
      this.mediaRecorder.stop();
    }
  }

  public dispose() {
    this.stop();
    if (this.meterTimerId !== null) {
      clearInterval(this.meterTimerId);
      this.meterTimerId = null;
    }
    void this.toggleMicrophone(false);
    if (this.currentBlobUrl) URL.revokeObjectURL(this.currentBlobUrl);
    if (this.currentWavUrl) URL.revokeObjectURL(this.currentWavUrl);
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

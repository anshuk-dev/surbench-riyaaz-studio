export type InstrumentId =
  | 'tanpura1'
  | 'tanpura2'
  | 'tabla'
  | 'harmonium'
  | 'swarmandal'
  | 'manjeera';

export type StudioTab = 'session' | 'instruments' | 'raga' | 'fx';

export type TanpuraTimbre = 'male' | 'female' | 'kharaj' | 'warm';

export type TanpuraTuningId = 'pa-sa-sa-sa' | 'ma-sa-sa-sa' | 'ni-sa-sa-sa' | 'sa-sa-sa-sa' | 'pa-sa-sa-sa-sa';

export type BolType =
  | 'Dha'
  | 'Dhin'
  | 'Na'
  | 'Ta'
  | 'Tin'
  | 'Ge'
  | 'Ke'
  | 'Ti'
  | 'Ra'
  | 'Ki'
  | 'Tun'
  | 'Kat';

export interface SwaraDef {
  id: number; // 0..11 semitone index
  short: string;
  name: string;
  justCents: number; // relative to Sa in cents
  keyLabel: string;
}

export interface RagaDef {
  id: string;
  name: string;
  thaat: string;
  prahar: string;
  swaras: number[]; // indices 0..11 present in raga
  aroha: number[];
  avaroha: number[];
  vadi: number;
  samvadi: number;
  isCustom?: boolean;
}

export interface TaalBeat {
  matra: number;
  bol: BolType;
  marker?: 'sam' | 'tali' | 'khali';
  vibhagStart?: boolean;
  taliNumber?: number;
}

export interface TaalDef {
  id: string;
  name: string;
  matras: number;
  vibhagPattern: number[];
  defaultBpm: number;
  beats: TaalBeat[];
}

export interface InstrumentChannelState {
  id: InstrumentId;
  name: string;
  subtitle: string;
  enabled: boolean;
  muted: boolean;
  volume: number; // 0..1
  pan: number; // -1..1
}

export interface TanpuraConfig {
  timbre: TanpuraTimbre;
  tuning: TanpuraTuningId;
  stringGains: [number, number, number, number, number];
  cycleSeconds: number; // pluck loop speed
  jawari: number; // 0..1 harmonic brightness
}

export interface FxState {
  eqLow: number; // -12..12 dB
  eqMid: number;
  eqHigh: number;
  reverbRoom: number; // 0..1
  reverbDry: number; // 0..1
  reverbWet: number; // 0..1
  reverbWidth: number; // 0..1
  envAttack: number; // 0.005..0.5 s
  envDecay: number; // 0.05..1.5 s
  envSustain: number; // 0.1..1
  envRelease: number; // 0.05..2.0 s
}

export interface TempoRampConfig {
  enabled: boolean;
  increasePct: number;
  everyCycles: number;
  tillBpm: number;
}

export interface SessionPreset {
  id: string;
  name: string;
  pitchIndex: number; // 0..11 (C..B)
  octaveShift: -1 | 0 | 1;
  fineCents: number;
  a4Freq: number;
  ragaId: string;
  taalId: string;
  bpm: number;
  shrutiOffsets: Record<number, number>; // -50..+50 cents per swara 0..11
  channels: Record<InstrumentId, InstrumentChannelState>;
  tanpura1: TanpuraConfig;
  tanpura2: TanpuraConfig;
  fx: FxState;
  ramp: TempoRampConfig;
  updatedAt: number;
}

export interface PitchReading {
  frequency: number;
  swaraShort: string;
  swaraName: string;
  westernNote: string;
  cents: number; // -50..+50
  clarity: number; // 0..1
  inRaga: boolean;
}

export interface SurBenchAndroidBridge {
  getAppInfo: () => string;
  isOnline: () => boolean;
  downloadAndInstallUpdate: (apkUrl: string) => void;
  openExternalUrl: (url: string) => void;
  setKeepScreenOn: (enabled: boolean) => void;
  saveBase64File: (filename: string, mimeType: string, base64Data: string) => void;
}

declare global {
  interface Window {
    SurBenchAndroid?: SurBenchAndroidBridge;
    __onSurBenchApkProgress?: (status: string, progress: number, message?: string) => void;
    __onSurBenchNetworkChange?: (online: boolean) => void;
  }
}


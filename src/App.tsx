import { Disc, Music2, Sliders, Sparkles, Square, CircleDot } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RiyaazEngine } from './audio/RiyaazEngine';
import { CalibrationStrip } from './components/CalibrationStrip';
import { FxRecorderView } from './components/FxRecorderView';
import { InstrumentRail } from './components/InstrumentRail';
import { InstrumentsView } from './components/InstrumentsView';
import { RagaShrutiView } from './components/RagaShrutiView';
import { SessionView } from './components/SessionView';
import { UpdatePromptBar, type AndroidUpdateProgress } from './components/UpdatePromptBar';
import {
  DEFAULT_FX,
  DEFAULT_RAGAS,
  INITIAL_PRESETS,
  TAALS,
  getSaFrequency
} from './data/musicTheory';
import {
  checkForUpdates,
  getRuntimePlatform,
  type RemoteVersionManifest
} from './services/updater';
import { APP_VERSION } from './version';
import type {
  BolType,
  FxState,
  InstrumentChannelState,
  InstrumentId,
  PitchReading,
  RagaDef,
  SessionPreset,
  StudioTab,
  TanpuraConfig,
  TempoRampConfig
} from './types/studio';

const STORAGE_PRESETS_KEY = 'surbench.presets.v1';
const STORAGE_RAGAS_KEY = 'surbench.customRagas.v1';
const STORAGE_ACTIVE_ID_KEY = 'surbench.activePresetId.v1';

function loadInitialPresets(): SessionPreset[] {
  try {
    const raw = localStorage.getItem(STORAGE_PRESETS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SessionPreset[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_PRESETS;
}

function loadCustomRagas(): RagaDef[] {
  try {
    const raw = localStorage.getItem(STORAGE_RAGAS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as RagaDef[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export function App() {
  const [presets, setPresets] = useState<SessionPreset[]>(loadInitialPresets);
  const [customRagas, setCustomRagas] = useState<RagaDef[]>(loadCustomRagas);
  const [activePresetId, setActivePresetId] = useState<string>(() => {
    const savedId = localStorage.getItem(STORAGE_ACTIVE_ID_KEY);
    const list = loadInitialPresets();
    return list.find((p) => p.id === savedId)?.id ?? list[0].id;
  });

  const initialPreset = useMemo(
    () => presets.find((p) => p.id === activePresetId) ?? presets[0],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Studio Musical State
  const [activeTab, setActiveTab] = useState<StudioTab>('session');
  const [sessionName, setSessionName] = useState(initialPreset.name);
  const [pitchIndex, setPitchIndex] = useState(initialPreset.pitchIndex);
  const [octaveShift, setOctaveShift] = useState<-1 | 0 | 1>(initialPreset.octaveShift);
  const [fineCents, setFineCents] = useState(initialPreset.fineCents);
  const [a4Freq, setA4Freq] = useState(initialPreset.a4Freq);
  const [ragaId, setRagaId] = useState(initialPreset.ragaId);
  const [taalId, setTaalId] = useState(initialPreset.taalId);
  const [bpm, setBpm] = useState(initialPreset.bpm);
  const [shrutiOffsets, setShrutiOffsets] = useState<Record<number, number>>(
    initialPreset.shrutiOffsets
  );
  const [channels, setChannels] = useState<Record<InstrumentId, InstrumentChannelState>>(
    initialPreset.channels
  );
  const [tanpura1, setTanpura1] = useState<TanpuraConfig>(initialPreset.tanpura1);
  const [tanpura2, setTanpura2] = useState<TanpuraConfig>(initialPreset.tanpura2);
  const [fx, setFx] = useState<FxState>(initialPreset.fx);
  const [ramp, setRamp] = useState<TempoRampConfig>(initialPreset.ramp);

  // Live Engine State
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeMatra, setActiveMatra] = useState(0);
  const [cycleCount, setCycleCount] = useState(1);
  const [activeTanpuraString, setActiveTanpuraString] = useState<{ 1: number; 2: number }>({
    1: -1,
    2: -1
  });
  const [lastPluckedString, setLastPluckedString] = useState<number | null>(null);
  const [micEnabled, setMicEnabled] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [pitchReading, setPitchReading] = useState<PitchReading | null>(null);
  const [micRms, setMicRms] = useState(0);
  const [musicRms, setMusicRms] = useState(0);

  // Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null);
  const [recordingWavUrl, setRecordingWavUrl] = useState<string | null>(null);
  const [recordingExt, setRecordingExt] = useState('webm');
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [micMixLevel, setMicMixLevel] = useState(0.95);
  const [musicMixLevel, setMusicMixLevel] = useState(0.85);

  // Harmonium & Wake Lock State
  const [autoLehra, setAutoLehra] = useState(true);
  const [harmoniumOctave, setHarmoniumOctave] = useState<-1 | 0 | 1>(0);

  // Online Update & Platform State
  const platform = useMemo(() => getRuntimePlatform(), []);
  const [isOnline, setIsOnline] = useState(() =>
    typeof window !== 'undefined' && window.SurBenchAndroid
      ? window.SurBenchAndroid.isOnline()
      : typeof navigator !== 'undefined'
        ? navigator.onLine
        : true
  );
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateManifest, setUpdateManifest] = useState<RemoteVersionManifest | null>(null);
  const [updateDismissed, setUpdateDismissed] = useState(false);
  const [updateStatusText, setUpdateStatusText] = useState<string | null>(null);
  const [currentVersion, setCurrentVersion] = useState(() => {
    try {
      const raw = typeof window !== 'undefined' ? window.SurBenchAndroid?.getAppInfo() : undefined;
      if (raw) {
        const parsed = JSON.parse(raw) as { versionName?: string };
        if (parsed.versionName) return parsed.versionName;
      }
    } catch {
      // ignore
    }
    return APP_VERSION;
  });
  const [androidProgress, setAndroidProgress] = useState<AndroidUpdateProgress>({
    status: 'idle',
    progress: 0
  });

  const engineRef = useRef<RiyaazEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new RiyaazEngine();
  }

  const allRagas = useMemo(() => [...DEFAULT_RAGAS, ...customRagas], [customRagas]);
  const activeRaga = useMemo(
    () => allRagas.find((r) => r.id === ragaId) ?? allRagas[0],
    [allRagas, ragaId]
  );
  const activeTaal = useMemo(
    () => TAALS.find((t) => t.id === taalId) ?? TAALS[0],
    [taalId]
  );
  const saHz = useMemo(
    () => getSaFrequency(pitchIndex, octaveShift, fineCents, a4Freq),
    [pitchIndex, octaveShift, fineCents, a4Freq]
  );

  // Sync callbacks once
  useEffect(() => {
    const engine = engineRef.current!;
    engine.setCallbacks({
      onBeat: (matra, cycle, effectiveBpm) => {
        setActiveMatra(matra);
        setCycleCount(cycle);
        setBpm((prev) => (prev !== effectiveBpm ? effectiveBpm : prev));
      },
      onTanpuraPluck: (which, stringIdx) => {
        setActiveTanpuraString((prev) => ({ ...prev, [which]: stringIdx }));
      },
      onSwarmandalPluck: (idx) => {
        setLastPluckedString(idx);
        window.setTimeout(() => {
          setLastPluckedString((cur) => (cur === idx ? null : cur));
        }, 260);
      },
      onPitch: (reading, mic, music) => {
        setPitchReading(reading);
        setMicRms(mic);
        setMusicRms(music);
      },
      onRecordingState: (rec, url, dur, wavUrl, ext) => {
        setIsRecording(rec);
        setRecordingUrl(url);
        setRecordingWavUrl(wavUrl);
        setRecordingExt(ext);
        setRecordingDuration(dur);
      }
    });

    return () => {
      engine.dispose();
    };
  }, []);

  // Push musical parameters to engine
  useEffect(() => {
    engineRef.current?.updateMusicalParams({
      pitchIndex,
      octaveShift,
      fineCents,
      a4Freq,
      bpm,
      raga: activeRaga,
      taal: activeTaal,
      shrutiOffsets,
      tanpura1,
      tanpura2,
      ramp,
      autoLehra,
      harmoniumOctave
    });
  }, [
    pitchIndex,
    octaveShift,
    fineCents,
    a4Freq,
    bpm,
    activeRaga,
    activeTaal,
    shrutiOffsets,
    tanpura1,
    tanpura2,
    ramp,
    autoLehra,
    harmoniumOctave
  ]);

  // Screen Wake Lock during active playback
  useEffect(() => {
    window.SurBenchAndroid?.setKeepScreenOn(isPlaying);
    let sentinel: WakeLockSentinel | null = null;
    if (isPlaying && 'wakeLock' in navigator) {
      void navigator.wakeLock
        .request('screen')
        .then((s) => {
          sentinel = s;
        })
        .catch(() => {
          // ignore unsupported/battery-saver rejection
        });
    }
    return () => {
      if (sentinel) void sentinel.release().catch(() => {});
    };
  }, [isPlaying]);

  const runUpdateCheck = useCallback(async (manual = false) => {
    setCheckingUpdate(true);
    if (manual) setUpdateStatusText(null);
    const res = await checkForUpdates();
    setCurrentVersion(res.currentVersion);
    setCheckingUpdate(false);

    if (res.error) {
      if (manual) setUpdateStatusText(res.error);
      return;
    }

    if (res.hasUpdate && res.manifest) {
      setUpdateManifest(res.manifest);
      setUpdateDismissed(false);
      setUpdateStatusText(`v${res.manifest.version} available`);
    } else {
      setUpdateManifest(null);
      if (manual) setUpdateStatusText(`Up to date (v${res.currentVersion})`);
    }
  }, []);

  // Auto-check on launch when online + whenever device reconnects to internet
  useEffect(() => {
    if (isOnline) {
      void runUpdateCheck(false);
    }

    const handleOnline = () => {
      setIsOnline(true);
      void runUpdateCheck(false);
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.__onSurBenchNetworkChange = (online: boolean) => {
      setIsOnline(online);
      if (online) void runUpdateCheck(false);
    };
    window.__onSurBenchApkProgress = (status: string, progress: number, message?: string) => {
      setAndroidProgress({
        status: status as AndroidUpdateProgress['status'],
        progress,
        message
      });
    };

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.__onSurBenchNetworkChange = undefined;
      window.__onSurBenchApkProgress = undefined;
    };
  }, [isOnline, runUpdateCheck]);

  const handleUpgradeNow = () => {
    if (!updateManifest) return;
    if (platform === 'android' && window.SurBenchAndroid) {
      setAndroidProgress({ status: 'downloading', progress: 0, message: 'Starting APK download...' });
      window.SurBenchAndroid.downloadAndInstallUpdate(updateManifest.androidApkUrl);
      return;
    }
    if (platform === 'macos') {
      window.open(updateManifest.macosDmgUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    window.location.reload();
  };

  useEffect(() => {
    engineRef.current?.updateChannels(channels);
  }, [channels]);

  useEffect(() => {
    engineRef.current?.applyFx(fx);
  }, [fx]);

  // Persist presets and custom ragas
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PRESETS_KEY, JSON.stringify(presets));
      localStorage.setItem(STORAGE_ACTIVE_ID_KEY, activePresetId);
    } catch {
      // ignore
    }
  }, [presets, activePresetId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_RAGAS_KEY, JSON.stringify(customRagas));
    } catch {
      // ignore
    }
  }, [customRagas]);

  const togglePlay = useCallback(() => {
    const engine = engineRef.current!;
    if (isPlaying) {
      engine.stop();
      setIsPlaying(false);
    } else {
      engine.start();
      setIsPlaying(true);
    }
  }, [isPlaying]);

  // Spacebar shortcut for transport
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (
        e.code === 'Space' &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLSelectElement) &&
        !(e.target instanceof HTMLButtonElement)
      ) {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [togglePlay]);

  const handleUpdateChannel = (id: InstrumentId, patch: Partial<InstrumentChannelState>) => {
    setChannels((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch }
    }));
  };

  const handleToggleMic = async () => {
    const next = !micEnabled;
    const res = await engineRef.current!.toggleMicrophone(next);
    if (!res.ok) {
      setMicError(res.error ?? 'Microphone unavailable');
      setMicEnabled(false);
    } else {
      setMicError(null);
      setMicEnabled(next);
    }
  };

  const handleToggleRecord = async () => {
    if (isRecording) {
      engineRef.current!.stopRecording();
      return;
    }
    const res = await engineRef.current!.startRecording();
    if (!res.ok) {
      setMicError(res.error ?? 'Recording failed');
    } else {
      setMicError(null);
      setMicEnabled(true);
    }
  };

  const snapshotCurrentPreset = (id: string, name: string): SessionPreset => ({
    id,
    name: name.trim() || 'Untitled Session',
    pitchIndex,
    octaveShift,
    fineCents,
    a4Freq,
    ragaId,
    taalId,
    bpm,
    shrutiOffsets: { ...shrutiOffsets },
    channels: structuredClone(channels),
    tanpura1: { ...tanpura1 },
    tanpura2: { ...tanpura2 },
    fx: { ...fx },
    ramp: { ...ramp },
    updatedAt: Date.now()
  });

  const handleLoadPreset = (p: SessionPreset) => {
    setActivePresetId(p.id);
    setSessionName(p.name);
    setPitchIndex(p.pitchIndex);
    setOctaveShift(p.octaveShift);
    setFineCents(p.fineCents);
    setA4Freq(p.a4Freq);
    setRagaId(p.ragaId);
    setTaalId(p.taalId);
    setBpm(p.bpm);
    setShrutiOffsets(p.shrutiOffsets);
    setChannels(structuredClone(p.channels));
    setTanpura1({ ...p.tanpura1 });
    setTanpura2({ ...p.tanpura2 });
    setFx({ ...p.fx });
    setRamp({ ...p.ramp });
  };

  const handleSavePreset = () => {
    const updated = snapshotCurrentPreset(activePresetId, sessionName);
    setPresets((prev) => prev.map((p) => (p.id === activePresetId ? updated : p)));
  };

  const handleCreatePreset = () => {
    const newId = `preset-${Date.now()}`;
    const nextName = sessionName.trim() ? `${sessionName.trim()} Copy` : 'New Riyaaz Session';
    const created = snapshotCurrentPreset(newId, nextName);
    setPresets((prev) => [created, ...prev]);
    setActivePresetId(newId);
    setSessionName(nextName);
  };

  const handleDeletePreset = (id: string) => {
    setPresets((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (id === activePresetId && next.length > 0) {
        handleLoadPreset(next[0]);
      }
      return next;
    });
  };

  const swarmandalStrings = useMemo(
    () => engineRef.current!.getSwarmandalStrings(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeRaga]
  );

  return (
    <div className="studio-shell">
      <InstrumentRail
        sessionName={sessionName}
        ragaName={activeRaga.name}
        taalName={activeTaal.name}
        pitchIndex={pitchIndex}
        saHz={saHz}
        bpm={bpm}
        isPlaying={isPlaying}
        onTogglePlay={togglePlay}
        channels={channels}
        onUpdateChannel={handleUpdateChannel}
        activeTanpuraString={activeTanpuraString}
        appVersion={currentVersion}
        isOnline={isOnline}
        checkingUpdate={checkingUpdate}
        updateStatusText={updateStatusText}
        onCheckUpdates={() => void runUpdateCheck(true)}
      />

      <main className="workspace">
        <header className="topbar">
          <nav className="nav-tabs" aria-label="Studio workspace views">
            <button
              type="button"
              className={`nav-tab ${activeTab === 'session' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('session')}
            >
              <Sliders size={15} />
              <span>Session</span>
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'instruments' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('instruments')}
            >
              <Music2 size={15} />
              <span>Harmonium &amp; Swarmandal</span>
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'raga' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('raga')}
            >
              <Sparkles size={15} />
              <span>Raga &amp; Shruti</span>
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === 'fx' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('fx')}
            >
              <Disc size={15} />
              <span>FX &amp; Recorder</span>
            </button>
          </nav>

          <div className="topbar-actions">
            <button
              type="button"
              className={`btn-record ${isRecording ? 'is-recording' : ''}`}
              onClick={handleToggleRecord}
            >
              {isRecording ? <Square size={14} /> : <CircleDot size={14} />}
              <span>{isRecording ? 'Stop Recording' : 'Record Session'}</span>
            </button>
          </div>
        </header>

        {updateManifest && !updateDismissed && (
          <UpdatePromptBar
            currentVersion={currentVersion}
            manifest={updateManifest}
            platform={platform}
            androidProgress={androidProgress}
            onUpgradeNow={handleUpgradeNow}
            onDismiss={() => setUpdateDismissed(true)}
          />
        )}

        <CalibrationStrip
          taal={activeTaal}
          activeMatra={activeMatra}
          cycleCount={cycleCount}
          bpm={bpm}
          isPlaying={isPlaying}
          saHz={saHz}
          pitchIndex={pitchIndex}
          raga={activeRaga}
          shrutiOffsets={shrutiOffsets}
          micEnabled={micEnabled}
          micError={micError}
          onToggleMic={handleToggleMic}
          pitchReading={pitchReading}
          onStrikeBol={(bol: BolType) => engineRef.current?.triggerTablaBol(bol)}
        />

        {activeTab === 'session' && (
          <SessionView
            sessionName={sessionName}
            onSessionNameChange={setSessionName}
            pitchIndex={pitchIndex}
            octaveShift={octaveShift}
            fineCents={fineCents}
            a4Freq={a4Freq}
            onPitchChange={setPitchIndex}
            onOctaveChange={setOctaveShift}
            onFineCentsChange={setFineCents}
            onA4Change={setA4Freq}
            raga={activeRaga}
            ragas={allRagas}
            onSelectRaga={setRagaId}
            onOpenRagaTab={() => setActiveTab('raga')}
            taalId={taalId}
            onSelectTaal={(id) => {
              setTaalId(id);
              const found = TAALS.find((t) => t.id === id);
              if (found) setBpm(found.defaultBpm);
            }}
            bpm={bpm}
            onBpmChange={setBpm}
            ramp={ramp}
            onRampChange={(patch) => setRamp((prev) => ({ ...prev, ...patch }))}
            presets={presets}
            activePresetId={activePresetId}
            onLoadPreset={handleLoadPreset}
            onSavePreset={handleSavePreset}
            onCreatePreset={handleCreatePreset}
            onDeletePreset={handleDeletePreset}
          />
        )}

        {activeTab === 'instruments' && (
          <InstrumentsView
            raga={activeRaga}
            tanpura1={tanpura1}
            tanpura2={tanpura2}
            onUpdateTanpura={(which, patch) => {
              if (which === 1) setTanpura1((prev) => ({ ...prev, ...patch }));
              else setTanpura2((prev) => ({ ...prev, ...patch }));
            }}
            swarmandalStrings={swarmandalStrings}
            lastPluckedString={lastPluckedString}
            onPluckSwarmandal={(idx) => engineRef.current?.pluckSwarmandal(idx)}
            onStrumSwarmandal={() => engineRef.current?.triggerSwarmandalSweep()}
            onHarmoniumNoteOn={(semi) => engineRef.current?.noteOnHarmonium(semi)}
            onHarmoniumNoteOff={(semi) => engineRef.current?.noteOffHarmonium(semi)}
            autoLehra={autoLehra}
            onToggleAutoLehra={setAutoLehra}
            harmoniumOctave={harmoniumOctave}
            onChangeHarmoniumOctave={setHarmoniumOctave}
            onPlayTablaBol={(bol: BolType) => engineRef.current?.triggerTablaBol(bol)}
            onPlayManjeera={() => engineRef.current?.triggerManjeera()}
          />
        )}

        {activeTab === 'raga' && (
          <RagaShrutiView
            ragas={allRagas}
            activeRaga={activeRaga}
            onSelectRaga={setRagaId}
            onAddCustomRaga={(r) => {
              setCustomRagas((prev) => [r, ...prev]);
              setRagaId(r.id);
            }}
            shrutiOffsets={shrutiOffsets}
            onShrutiChange={(swaraId, cents) =>
              setShrutiOffsets((prev) => ({ ...prev, [swaraId]: cents }))
            }
            onResetShruti={() => setShrutiOffsets({})}
            onAuditionSwara={(swaraId) => engineRef.current?.noteOnHarmonium(swaraId)}
            onAuditionStop={(swaraId) => engineRef.current?.noteOffHarmonium(swaraId)}
          />
        )}

        {activeTab === 'fx' && (
          <FxRecorderView
            fx={fx}
            onUpdateFx={(patch) => setFx((prev) => ({ ...prev, ...patch }))}
            onResetFx={() => setFx({ ...DEFAULT_FX })}
            isRecording={isRecording}
            onToggleRecord={handleToggleRecord}
            recordingUrl={recordingUrl}
            recordingWavUrl={recordingWavUrl}
            recordingExt={recordingExt}
            recordingDuration={recordingDuration}
            micMixLevel={micMixLevel}
            musicMixLevel={musicMixLevel}
            onMixChange={(mic, music) => {
              setMicMixLevel(mic);
              setMusicMixLevel(music);
              engineRef.current?.setRecordingMix(mic, music);
            }}
            micRms={micRms}
            musicRms={musicRms}
            micError={micError}
          />
        )}
      </main>
    </div>
  );
}

export default App;

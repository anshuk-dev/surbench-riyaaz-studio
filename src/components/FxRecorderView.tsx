import { Download, Mic, RotateCcw, Square } from 'lucide-react';
import { blobToBase64 } from '../audio/wavEncoder';
import type { FxState } from '../types/studio';

interface FxRecorderViewProps {
  fx: FxState;
  onUpdateFx: (patch: Partial<FxState>) => void;
  onResetFx: () => void;
  isRecording: boolean;
  onToggleRecord: () => void;
  recordingUrl: string | null;
  recordingWavUrl: string | null;
  recordingExt: string;
  recordingDuration: number;
  micMixLevel: number;
  musicMixLevel: number;
  onMixChange: (micLevel: number, musicLevel: number) => void;
  micRms: number;
  musicRms: number;
  micError: string | null;
}

export function FxRecorderView({
  fx,
  onUpdateFx,
  onResetFx,
  isRecording,
  onToggleRecord,
  recordingUrl,
  recordingWavUrl,
  recordingExt,
  recordingDuration,
  micMixLevel,
  musicMixLevel,
  onMixChange,
  micRms,
  musicRms,
  micError
}: FxRecorderViewProps) {
  const micPct = Math.min(100, Math.round(micRms * 450));
  const musicPct = Math.min(100, Math.round(musicRms * 350));

  const handleSaveTake = async (url: string, ext: string, mime: string) => {
    const filename = `surbench-riyaaz-${Date.now()}.${ext}`;
    if (window.SurBenchAndroid) {
      const resp = await fetch(url);
      const blob = await resp.blob();
      const b64 = await blobToBase64(blob);
      window.SurBenchAndroid.saveBase64File(filename, mime, b64);
      return;
    }
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="two-col-ruled">
      <div style={{ display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--rule-hairline)' }}>
        <section className="ledger-section" aria-label="3-band equalizer">
          <div className="zone-header">
            <h2 className="zone-title">Master Equalizer (EQ)</h2>
            <button type="button" className="btn-secondary" onClick={onResetFx}>
              <RotateCcw size={14} />
              <span>Reset All FX</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { key: 'eqHigh' as const, label: 'High (4.2 kHz)', val: fx.eqHigh },
              { key: 'eqMid' as const, label: 'Mid (1.0 kHz)', val: fx.eqMid },
              { key: 'eqLow' as const, label: 'Low (180 Hz)', val: fx.eqLow }
            ].map((band) => (
              <div
                key={band.key}
                style={{ display: 'grid', gridTemplateColumns: '110px 1fr 56px', alignItems: 'center', gap: 10 }}
              >
                <span style={{ fontSize: '0.84rem', fontWeight: 500 }}>{band.label}</span>
                <input
                  type="range"
                  min={-12}
                  max={12}
                  step={0.5}
                  value={band.val}
                  aria-label={band.label}
                  onChange={(e) => onUpdateFx({ [band.key]: Number(e.target.value) })}
                />
                <span className="mono" style={{ fontSize: '0.78rem', textAlign: 'right' }}>
                  {band.val >= 0 ? `+${band.val.toFixed(1)}` : band.val.toFixed(1)} dB
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="ledger-section" style={{ borderBottom: 'none' }} aria-label="Reverb and envelope shaping">
          <div className="zone-header">
            <h2 className="zone-title">Acoustic Room Reverb &amp; ADSR Envelope</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink-secondary)' }}>
                Reverb Chamber
              </div>
              {[
                { key: 'reverbRoom' as const, label: 'Room Size', val: fx.reverbRoom },
                { key: 'reverbDry' as const, label: 'Dry Signal', val: fx.reverbDry },
                { key: 'reverbWet' as const, label: 'Wet Tail', val: fx.reverbWet },
                { key: 'reverbWidth' as const, label: 'Stereo Width', val: fx.reverbWidth }
              ].map((ctrl) => (
                <div key={ctrl.key}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem' }}>
                    <span>{ctrl.label}</span>
                    <span className="mono">{Math.round(ctrl.val * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(ctrl.val * 100)}
                    aria-label={ctrl.label}
                    onChange={(e) => onUpdateFx({ [ctrl.key]: Number(e.target.value) / 100 })}
                  />
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink-secondary)' }}>
                Pluck &amp; Reed Envelope
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem' }}>
                  <span>Attack</span>
                  <span className="mono">{Math.round(fx.envAttack * 1000)} ms</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={250}
                  value={Math.round(fx.envAttack * 1000)}
                  aria-label="Envelope attack"
                  onChange={(e) => onUpdateFx({ envAttack: Number(e.target.value) / 1000 })}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem' }}>
                  <span>Decay</span>
                  <span className="mono">{fx.envDecay.toFixed(2)} s</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={120}
                  value={Math.round(fx.envDecay * 100)}
                  aria-label="Envelope decay"
                  onChange={(e) => onUpdateFx({ envDecay: Number(e.target.value) / 100 })}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem' }}>
                  <span>Sustain</span>
                  <span className="mono">{Math.round(fx.envSustain * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={100}
                  value={Math.round(fx.envSustain * 100)}
                  aria-label="Envelope sustain"
                  onChange={(e) => onUpdateFx({ envSustain: Number(e.target.value) / 100 })}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem' }}>
                  <span>Release</span>
                  <span className="mono">{fx.envRelease.toFixed(2)} s</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={180}
                  value={Math.round(fx.envRelease * 100)}
                  aria-label="Envelope release"
                  onChange={(e) => onUpdateFx({ envRelease: Number(e.target.value) / 100 })}
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="ledger-section" style={{ borderBottom: 'none' }} aria-label="Practice session recorder">
        <div className="zone-header">
          <div>
            <h2 className="zone-title">Practice Session Recorder</h2>
            <span className="zone-sub">
              Mix microphone + accompaniment levels and download locally
            </span>
          </div>
          <button
            type="button"
            className={`btn-record ${isRecording ? 'is-recording' : ''}`}
            onClick={onToggleRecord}
          >
            {isRecording ? <Square size={14} /> : <Mic size={14} />}
            <span>{isRecording ? 'Stop Recording' : 'Start Recording'}</span>
          </button>
        </div>

        {micError && (
          <div
            style={{
              padding: '8px 12px',
              border: '1px solid var(--signal-sam)',
              background: 'var(--signal-sam-soft)',
              color: 'var(--signal-sam)',
              fontSize: '0.84rem'
            }}
          >
            Microphone note: {micError} (Accompaniment-only recording still works)
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div style={{ borderTop: '1px solid var(--rule-hairline)', paddingTop: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 600 }}>
              <span>Microphone Input Mix</span>
              <span className="mono">{Math.round(micMixLevel * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={150}
              value={Math.round(micMixLevel * 100)}
              aria-label="Recording microphone level"
              onChange={(e) => onMixChange(Number(e.target.value) / 100, musicMixLevel)}
            />
            <div className="vu-track" aria-label="Microphone level meter">
              <div className="vu-fill" style={{ width: `${micPct}%` }} />
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--rule-hairline)', paddingTop: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 600 }}>
              <span>Accompaniment Mix</span>
              <span className="mono">{Math.round(musicMixLevel * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={150}
              value={Math.round(musicMixLevel * 100)}
              aria-label="Recording accompaniment level"
              onChange={(e) => onMixChange(micMixLevel, Number(e.target.value) / 100)}
            />
            <div className="vu-track" aria-label="Accompaniment level meter">
              <div className="vu-fill" style={{ width: `${musicPct}%`, background: 'var(--accent-brass)' }} />
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--rule-hairline)',
            paddingTop: 14,
            display: 'flex',
            flexDirection: 'column',
            gap: 10
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <strong style={{ fontSize: '0.88rem' }}>
              {isRecording
                ? 'Recording live take...'
                : recordingUrl
                  ? `Latest Take (${recordingDuration.toFixed(1)}s)`
                  : 'No take recorded yet'}
            </strong>
            {recordingUrl && !isRecording && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {recordingWavUrl && (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => void handleSaveTake(recordingWavUrl, 'wav', 'audio/wav')}
                  >
                    <Download size={14} />
                    <span>Save WAV</span>
                  </button>
                )}
                <button
                  type="button"
                  className={recordingWavUrl ? 'btn-secondary' : 'btn-primary'}
                  onClick={() =>
                    void handleSaveTake(
                      recordingUrl,
                      recordingExt,
                      recordingExt === 'm4a' ? 'audio/mp4' : 'audio/webm'
                    )
                  }
                >
                  <Download size={14} />
                  <span>Save {recordingExt.toUpperCase()}</span>
                </button>
              </div>
            )}
          </div>

          {recordingUrl && !isRecording ? (
            <audio controls src={recordingUrl} style={{ width: '100%' }} />
          ) : (
            <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
              Start accompaniment and press Start Recording to capture your vocal or instrument practice take directly in the browser.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

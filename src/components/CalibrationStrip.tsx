import { Mic, MicOff } from 'lucide-react';
import { BASE_PITCHES } from '../data/musicTheory';
import type { PitchReading, TaalDef } from '../types/studio';

interface CalibrationStripProps {
  taal: TaalDef;
  activeMatra: number;
  cycleCount: number;
  isPlaying: boolean;
  saHz: number;
  pitchIndex: number;
  micEnabled: boolean;
  micError: string | null;
  onToggleMic: () => void;
  pitchReading: PitchReading | null;
}

export function CalibrationStrip({
  taal,
  activeMatra,
  cycleCount,
  isPlaying,
  saHz,
  pitchIndex,
  micEnabled,
  micError,
  onToggleMic,
  pitchReading
}: CalibrationStripProps) {
  const pitchInfo = BASE_PITCHES[pitchIndex];
  const isLocked = Boolean(pitchReading && Math.abs(pitchReading.cents) <= 9);
  const needleOffsetPct = pitchReading
    ? Math.max(4, Math.min(96, 50 + pitchReading.cents * 0.92))
    : 50;

  return (
    <section className="calibration-grid" aria-label="Live taal cycle and pitch calibration">
      {/* Left: Taal Vibhag Matra Strip */}
      <div className="panel">
        <div className="panel-head">
          <h2 className="panel-title">
            Taal Cycle · {taal.name} ({taal.matras} Matras · {taal.vibhagPattern.join('-')})
          </h2>
          <span className="panel-meta mono">
            {isPlaying ? `Cycle ${cycleCount}` : 'Stopped'}
          </span>
        </div>

        <div className="vibhag-grid" role="list" aria-label={`${taal.name} beats`}>
          {taal.beats.map((b, idx) => {
            const isCurrent = isPlaying && activeMatra === idx;
            const isSam = b.marker === 'sam';
            const isBeatOne = idx === 0;
            const markLabel =
              b.marker === 'sam'
                ? 'Sam'
                : b.marker === 'khali'
                  ? 'Khali'
                  : b.marker === 'tali'
                    ? `T${b.taliNumber ?? ''}`
                    : '';

            return (
              <div
                key={b.matra}
                role="listitem"
                className={`matra-cell ${b.vibhagStart ? 'is-vibhag-start' : ''} ${
                  isBeatOne ? 'is-beat-one' : ''
                } ${isCurrent ? 'is-active' : ''} ${isSam ? 'is-sam' : ''}`}
              >
                <span className="matra-bol">{b.bol}</span>
                <span className="matra-num mono">
                  {b.matra}
                  {markLabel ? ` · ${markLabel}` : ''}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Calibrated 1px Hairline Shruti Pitch Needle */}
      <div className="panel pitch-box">
        <div className="panel-head" style={{ marginBottom: 4 }}>
          <div>
            <h2 className="panel-title">Live Shruti Pitch Meter</h2>
            <span className="panel-meta mono">
              Sa = {pitchInfo.note} ({saHz.toFixed(2)} Hz)
            </span>
          </div>

          <button
            type="button"
            className={micEnabled ? 'btn-primary' : 'btn-secondary'}
            onClick={onToggleMic}
            aria-pressed={micEnabled}
          >
            {micEnabled ? <Mic size={14} /> : <MicOff size={14} />}
            <span>{micEnabled ? 'Mic On' : 'Enable Mic'}</span>
          </button>
        </div>

        {micError ? (
          <div style={{ fontSize: '0.84rem', color: 'var(--signal-sam)' }}>{micError}</div>
        ) : (
          <>
            <div className="pitch-readout">
              <div>
                <span className={`pitch-swara ${isLocked ? 'is-locked' : ''}`}>
                  {pitchReading ? pitchReading.swaraShort : '—'}
                </span>
                <span
                  style={{
                    marginLeft: 8,
                    fontSize: '0.86rem',
                    color: 'var(--ink-secondary)'
                  }}
                >
                  {pitchReading
                    ? `${pitchReading.swaraName} (${pitchReading.westernNote})`
                    : micEnabled
                      ? 'Sing or play a steady note'
                      : 'Turn on Mic to measure pitch'}
                </span>
              </div>

              <div className="mono" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                {pitchReading ? (
                  <span style={{ color: isLocked ? 'var(--signal-pitch)' : 'var(--accent-brass)' }}>
                    {pitchReading.frequency.toFixed(1)} Hz ·{' '}
                    {pitchReading.cents >= 0 ? '+' : ''}
                    {Math.round(pitchReading.cents)}c
                  </span>
                ) : (
                  <span style={{ color: 'var(--ink-muted)' }}>0.0 Hz</span>
                )}
              </div>
            </div>

            <div className="pitch-scale" aria-label="Pitch deviation in cents">
              <div className="pitch-ticks" aria-hidden="true">
                {Array.from({ length: 11 }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`pitch-tick ${idx === 0 || idx === 5 || idx === 10 ? 'is-major' : ''}`}
                  />
                ))}
              </div>
              <span className="mono">-50c</span>
              <span className="mono">-25c</span>
              <span className="mono pitch-zero-label">0c</span>
              <span className="mono">+25c</span>
              <span className="mono">+50c</span>
              <div
                className="pitch-needle-track"
                style={{ transform: `translateX(${needleOffsetPct}%)` }}
                aria-hidden="true"
              >
                <div
                  className={`pitch-needle-line ${pitchReading ? 'is-active' : ''} ${
                    isLocked ? 'is-locked' : ''
                  }`}
                />
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

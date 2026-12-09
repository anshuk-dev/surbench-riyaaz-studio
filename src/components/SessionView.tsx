import { Plus, Save, Trash2 } from 'lucide-react';
import { useRef } from 'react';
import { BASE_PITCHES, SWARAS, TAALS, TEMPO_PRESETS } from '../data/musicTheory';
import type { RagaDef, SessionPreset, TempoRampConfig } from '../types/studio';

interface SessionViewProps {
  sessionName: string;
  onSessionNameChange: (name: string) => void;
  pitchIndex: number;
  octaveShift: -1 | 0 | 1;
  fineCents: number;
  a4Freq: number;
  onPitchChange: (pitchIndex: number) => void;
  onOctaveChange: (oct: -1 | 0 | 1) => void;
  onFineCentsChange: (cents: number) => void;
  onA4Change: (hz: number) => void;
  raga: RagaDef;
  ragas: RagaDef[];
  onSelectRaga: (id: string) => void;
  onOpenRagaTab: () => void;
  taalId: string;
  onSelectTaal: (id: string) => void;
  bpm: number;
  onBpmChange: (bpm: number) => void;
  ramp: TempoRampConfig;
  onRampChange: (patch: Partial<TempoRampConfig>) => void;
  presets: SessionPreset[];
  activePresetId: string;
  onLoadPreset: (preset: SessionPreset) => void;
  onSavePreset: () => void;
  onCreatePreset: () => void;
  onDeletePreset: (id: string) => void;
}

export function SessionView({
  sessionName,
  onSessionNameChange,
  pitchIndex,
  octaveShift,
  fineCents,
  a4Freq,
  onPitchChange,
  onOctaveChange,
  onFineCentsChange,
  onA4Change,
  raga,
  ragas,
  onSelectRaga,
  onOpenRagaTab,
  taalId,
  onSelectTaal,
  bpm,
  onBpmChange,
  ramp,
  onRampChange,
  presets,
  activePresetId,
  onLoadPreset,
  onSavePreset,
  onCreatePreset,
  onDeletePreset
}: SessionViewProps) {
  const tapTimesRef = useRef<number[]>([]);

  const handleTapTempo = () => {
    const now = performance.now();
    const recent = tapTimesRef.current.filter((t) => now - t < 2500);
    recent.push(now);
    tapTimesRef.current = recent;
    if (recent.length >= 2) {
      let sum = 0;
      for (let i = 1; i < recent.length; i++) {
        sum += recent[i] - recent[i - 1];
      }
      const avgMs = sum / (recent.length - 1);
      const nextBpm = Math.round(60000 / avgMs);
      onBpmChange(Math.max(24, Math.min(320, nextBpm)));
    }
  };

  return (
    <div className="session-ledger">
      {/* Ruled 3-zone Acoustic Bench */}
      <div className="bench-grid">
        {/* Zone 1: Base Pitch & Calibration */}
        <section className="bench-col" aria-label="Base pitch and octave tuning">
          <div className="zone-header">
            <h2 className="zone-title">Tuned On · Base Sa</h2>
            <span className="zone-meta mono">A4 = {a4Freq} Hz</span>
          </div>

          <div className="pitch-grid" role="group" aria-label="Base pitch selector">
            {BASE_PITCHES.map((p) => (
              <button
                key={p.index}
                type="button"
                className={`ledger-key ${pitchIndex === p.index ? 'is-selected' : ''}`}
                onClick={() => onPitchChange(p.index)}
                aria-pressed={pitchIndex === p.index}
              >
                <span className="ledger-key-note">{p.note}</span>
                <span className="ledger-key-sub">{p.hindustani}</span>
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
            {([-1, 0, 1] as const).map((oct) => (
              <button
                key={oct}
                type="button"
                className={`ledger-key ${octaveShift === oct ? 'is-selected' : ''}`}
                style={{ padding: '6px 4px' }}
                onClick={() => onOctaveChange(oct)}
                aria-pressed={octaveShift === oct}
              >
                {oct === -1 ? 'Low (-1)' : oct === 0 ? 'Mid (0)' : 'High (+1)'}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label
                htmlFor="fine-cents-range"
                style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 500 }}
              >
                <span>Fine Tune</span>
                <span className="mono">{fineCents >= 0 ? `+${fineCents}` : fineCents}c</span>
              </label>
              <input
                id="fine-cents-range"
                type="range"
                min={-50}
                max={50}
                value={fineCents}
                onChange={(e) => onFineCentsChange(Number(e.target.value))}
              />
            </div>

            <div>
              <label
                htmlFor="a4-range"
                style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 500 }}
              >
                <span>A4 Ref</span>
                <span className="mono">{a4Freq} Hz</span>
              </label>
              <input
                id="a4-range"
                type="range"
                min={432}
                max={448}
                value={a4Freq}
                onChange={(e) => onA4Change(Number(e.target.value))}
              />
            </div>
          </div>
        </section>

        {/* Zone 2: Raga, Taal & Laya */}
        <section className="bench-col" aria-label="Raga, taal, and laya selection">
          <div className="zone-header">
            <h2 className="zone-title">Raga &amp; Taal</h2>
            <button type="button" className="btn-secondary" onClick={onOpenRagaTab}>
              Edit Shruti
            </button>
          </div>

          <div>
            <label
              htmlFor="session-raga-select"
              style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, marginBottom: 4, color: 'var(--ink-secondary)' }}
            >
              Raga · {raga.thaat} Thaat · {raga.prahar}
            </label>
            <select
              id="session-raga-select"
              className="field-select"
              value={raga.id}
              onChange={(e) => onSelectRaga(e.target.value)}
            >
              {ragas.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.thaat})
                </option>
              ))}
            </select>

            <div className="swara-ladder" aria-label="Active raga swaras">
              {raga.swaras.map((idx) => (
                <span
                  key={idx}
                  className={`swara-pill mono ${idx === raga.vadi ? 'is-vadi' : ''}`}
                  title={idx === raga.vadi ? 'Vadi (king note)' : SWARAS[idx].name}
                >
                  {SWARAS[idx].short}
                </span>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="session-taal-select"
              style={{ display: 'block', fontSize: '0.8rem', fontWeight: 500, marginBottom: 4, color: 'var(--ink-secondary)' }}
            >
              Taal (Rhythmic Cycle)
            </label>
            <select
              id="session-taal-select"
              className="field-select"
              value={taalId}
              onChange={(e) => onSelectTaal(e.target.value)}
            >
              {TAALS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.matras} matras · {t.vibhagPattern.join('-')})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 500, marginBottom: 6, color: 'var(--ink-secondary)' }}>
              7 Tempo Layas
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {TEMPO_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  className={`ledger-key ${Math.abs(bpm - preset.bpm) <= 8 ? 'is-selected' : ''}`}
                  style={{ padding: '4px 8px', fontSize: '0.76rem' }}
                  onClick={() => onBpmChange(preset.bpm)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Zone 3: Tempo & Progressive Speed Ramp */}
        <section className="bench-col" aria-label="Tempo and progressive BPM ramp">
          <div className="zone-header" style={{ alignItems: 'baseline' }}>
            <h2 className="zone-title">Tempo</h2>
            <span className="bpm-figure mono">{bpm} BPM</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onBpmChange(Math.max(24, bpm - 2))}
              aria-label="Decrease BPM by 2"
            >
              −
            </button>
            <input
              type="range"
              min={24}
              max={320}
              value={bpm}
              aria-label="Tempo BPM"
              onChange={(e) => onBpmChange(Number(e.target.value))}
            />
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onBpmChange(Math.min(320, bpm + 2))}
              aria-label="Increase BPM by 2"
            >
              +
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onBpmChange(Math.max(24, Math.round(bpm / 2)))}
            >
              / 2
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onBpmChange(Math.min(320, Math.round(bpm * 2)))}
            >
              × 2
            </button>
            <button type="button" className="btn-primary" onClick={handleTapTempo}>
              Tap Beats
            </button>
          </div>

          <div
            style={{
              borderTop: '1px solid var(--rule-hairline)',
              paddingTop: 10,
              display: 'flex',
              flexDirection: 'column',
              gap: 8
            }}
          >
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', fontWeight: 500 }}>
              <input
                type="checkbox"
                checked={ramp.enabled}
                onChange={(e) => onRampChange({ enabled: e.target.checked })}
              />
              <span>Auto-increase BPM across cycles</span>
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              <div>
                <label htmlFor="ramp-pct" style={{ fontSize: '0.74rem', color: 'var(--ink-secondary)' }}>
                  Increase %
                </label>
                <input
                  id="ramp-pct"
                  type="number"
                  min={1}
                  max={25}
                  className="field-input mono"
                  value={ramp.increasePct}
                  onChange={(e) => onRampChange({ increasePct: Math.max(1, Number(e.target.value)) })}
                />
              </div>
              <div>
                <label htmlFor="ramp-cycles" style={{ fontSize: '0.74rem', color: 'var(--ink-secondary)' }}>
                  Every cycles
                </label>
                <input
                  id="ramp-cycles"
                  type="number"
                  min={1}
                  max={32}
                  className="field-input mono"
                  value={ramp.everyCycles}
                  onChange={(e) => onRampChange({ everyCycles: Math.max(1, Number(e.target.value)) })}
                />
              </div>
              <div>
                <label htmlFor="ramp-till" style={{ fontSize: '0.74rem', color: 'var(--ink-secondary)' }}>
                  Till BPM
                </label>
                <input
                  id="ramp-till"
                  type="number"
                  min={40}
                  max={320}
                  className="field-input mono"
                  value={ramp.tillBpm}
                  onChange={(e) => onRampChange({ tillBpm: Math.max(40, Number(e.target.value)) })}
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Ruled Saved Presets Strip */}
      <section className="presets-band" aria-label="Saved practice sessions">
        <div className="zone-header" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 className="zone-title">Practice Ledger &amp; Presets</h2>
            <span className="zone-sub">Single-click recall · stored locally in browser</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <input
              type="text"
              className="field-input"
              style={{ width: 210 }}
              aria-label="Session name"
              value={sessionName}
              onChange={(e) => onSessionNameChange(e.target.value)}
              placeholder="Session name"
            />
            <button type="button" className="btn-primary" onClick={onSavePreset}>
              <Save size={14} />
              <span>Save</span>
            </button>
            <button type="button" className="btn-secondary" onClick={onCreatePreset}>
              <Plus size={14} />
              <span>Save as New</span>
            </button>
          </div>
        </div>

        <div className="presets-strip">
          {presets.map((p) => {
            const pRaga = ragas.find((r) => r.id === p.ragaId)?.name ?? p.ragaId;
            const pTaal = TAALS.find((t) => t.id === p.taalId)?.name ?? p.taalId;
            const pPitch = BASE_PITCHES[p.pitchIndex]?.note ?? 'C';
            const isSel = p.id === activePresetId;

            return (
              <div
                key={p.id}
                className={`preset-row ${isSel ? 'is-selected' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => onLoadPreset(p)}
                  className="preset-load-btn"
                >
                  <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{p.name}</span>
                  <span
                    className="mono"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 6,
                      fontSize: '0.72rem',
                      opacity: 0.82
                    }}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {pPitch} · {pRaga} · {pTaal}
                    </span>
                    <span style={{ flexShrink: 0, fontWeight: 600 }}>{p.bpm} BPM</span>
                  </span>
                </button>

                {presets.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Delete preset ${p.name}`}
                    onClick={() => onDeletePreset(p.id)}
                    className="preset-del-btn"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

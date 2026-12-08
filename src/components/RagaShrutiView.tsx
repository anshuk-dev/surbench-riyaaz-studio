import { Plus, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { SWARAS } from '../data/musicTheory';
import type { RagaDef } from '../types/studio';

interface RagaShrutiViewProps {
  ragas: RagaDef[];
  activeRaga: RagaDef;
  onSelectRaga: (id: string) => void;
  onAddCustomRaga: (raga: RagaDef) => void;
  shrutiOffsets: Record<number, number>;
  onShrutiChange: (swaraId: number, cents: number) => void;
  onResetShruti: () => void;
  onAuditionSwara: (swaraId: number) => void;
  onAuditionStop: (swaraId: number) => void;
}

export function RagaShrutiView({
  ragas,
  activeRaga,
  onSelectRaga,
  onAddCustomRaga,
  shrutiOffsets,
  onShrutiChange,
  onResetShruti,
  onAuditionSwara,
  onAuditionStop
}: RagaShrutiViewProps) {
  const [search, setSearch] = useState('');
  const [customName, setCustomName] = useState('');
  const [customThaat, setCustomThaat] = useState('Custom');
  const [customSwaras, setCustomSwaras] = useState<number[]>([0, 2, 4, 7, 9]);

  const filteredRagas = ragas.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.thaat.toLowerCase().includes(search.toLowerCase())
  );

  const toggleCustomSwara = (id: number) => {
    if (id === 0) return; // Sa is always root
    setCustomSwaras((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].sort((a, b) => a - b)
    );
  };

  const handleCreateCustom = () => {
    const trimmed = customName.trim();
    if (!trimmed) return;
    const swaras = customSwaras.includes(0) ? customSwaras : [0, ...customSwaras];
    const newRaga: RagaDef = {
      id: `custom-${Date.now()}`,
      name: trimmed,
      thaat: customThaat.trim() || 'Custom',
      prahar: 'Anytime',
      swaras,
      aroha: [...swaras, 12],
      avaroha: [12, ...[...swaras].reverse()],
      vadi: swaras[1] ?? 0,
      samvadi: swaras[swaras.length - 1] ?? 7,
      isCustom: true
    };
    onAddCustomRaga(newRaga);
    setCustomName('');
  };

  return (
    <div className="two-col">
      {/* Left: Raga Catalog + Custom Raga Creator */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <section className="panel" aria-label="Raga library">
          <div className="panel-head">
            <h2 className="panel-title">Raga Library ({ragas.length})</h2>
            <input
              type="search"
              className="field-input"
              style={{ width: 200 }}
              placeholder="Filter raga or thaat..."
              aria-label="Filter ragas"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))',
              gap: 8,
              maxHeight: 330,
              overflowY: 'auto',
              paddingRight: 4
            }}
          >
            {filteredRagas.map((r) => {
              const isSel = r.id === activeRaga.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  className={`preset-tile ${isSel ? 'is-selected' : ''}`}
                  onClick={() => onSelectRaga(r.id)}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                    {r.name} {r.isCustom ? '(Custom)' : ''}
                  </div>
                  <div style={{ fontSize: '0.76rem', opacity: 0.8 }}>{r.thaat} · {r.prahar}</div>
                  <div className="mono" style={{ fontSize: '0.73rem', opacity: 0.78 }}>
                    {r.swaras.map((s) => SWARAS[s].short).join(' ')}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="panel" aria-label="Custom raga builder">
          <div className="panel-head">
            <h2 className="panel-title">Create Custom Raga</h2>
            <span className="panel-meta">Sa is fixed root</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: 8, marginBottom: 10 }}>
            <input
              type="text"
              className="field-input"
              placeholder="New Raga name..."
              aria-label="Custom raga name"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
            />
            <input
              type="text"
              className="field-input"
              placeholder="Thaat"
              aria-label="Custom raga thaat"
              value={customThaat}
              onChange={(e) => setCustomThaat(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6, marginBottom: 12 }}>
            {SWARAS.map((s) => {
              const on = customSwaras.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`tile-btn ${on ? 'is-selected' : ''}`}
                  onClick={() => toggleCustomSwara(s.id)}
                  disabled={s.id === 0}
                >
                  {s.short}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={handleCreateCustom}
            disabled={!customName.trim()}
          >
            <Plus size={14} />
            <span>Save &amp; Load Custom Raga</span>
          </button>
        </section>
      </div>

      {/* Right: 22-Shruti Microtonal Tuning Table */}
      <section className="panel" aria-label="Shruti microtonal fine tuning">
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Shruti Micro-Tuning · {activeRaga.name}</h2>
            <span className="panel-meta">
              Hold any Swara button to audition · Just Intonation + custom cents offset
            </span>
          </div>
          <button type="button" className="btn-secondary" onClick={onResetShruti}>
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {SWARAS.map((s) => {
            const inRaga = activeRaga.swaras.includes(s.id);
            const offset = shrutiOffsets[s.id] ?? 0;
            return (
              <div
                key={s.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '76px 1fr 64px',
                  alignItems: 'center',
                  gap: 10,
                  padding: '6px 8px',
                  borderRadius: 6,
                  background: inRaga ? 'var(--surface-ground)' : 'transparent',
                  border: inRaga ? '1px solid var(--border-hairline)' : '1px solid transparent',
                  opacity: inRaga ? 1 : 0.52
                }}
              >
                <button
                  type="button"
                  className={`tile-btn ${inRaga ? 'is-selected' : ''}`}
                  style={{ padding: '5px 6px', fontSize: '0.82rem' }}
                  onPointerDown={() => onAuditionSwara(s.id)}
                  onPointerUp={() => onAuditionStop(s.id)}
                  onPointerLeave={() => onAuditionStop(s.id)}
                >
                  {s.short}
                </button>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                    <span style={{ fontWeight: 600 }}>{s.name}</span>
                    <span className="mono" style={{ color: 'var(--ink-muted)' }}>
                      JI {s.justCents.toFixed(1)}c
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-50}
                    max={50}
                    value={offset}
                    disabled={s.id === 0}
                    aria-label={`${s.name} shruti offset in cents`}
                    onChange={(e) => onShrutiChange(s.id, Number(e.target.value))}
                  />
                </div>

                <span className="mono" style={{ fontSize: '0.82rem', fontWeight: 600, textAlign: 'right' }}>
                  {offset >= 0 ? `+${offset}c` : `${offset}c`}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

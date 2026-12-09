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
    if (id === 0) return;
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
    <div className="two-col-ruled">
      <div style={{ display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--rule-hairline)' }}>
        <section className="ledger-section" aria-label="Raga library">
          <div className="zone-header">
            <h2 className="zone-title">Raga Library ({ragas.length})</h2>
            <input
              type="search"
              className="field-input"
              style={{ width: 190 }}
              placeholder="Filter raga or thaat"
              aria-label="Filter ragas"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(168px, 1fr))',
              borderTop: '1px solid var(--rule-hairline)',
              borderLeft: '1px solid var(--rule-hairline)',
              maxHeight: 330,
              overflowY: 'auto'
            }}
          >
            {filteredRagas.map((r) => {
              const isSel = r.id === activeRaga.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  className={`preset-row ${isSel ? 'is-selected' : ''}`}
                  style={{ padding: '9px 10px', textAlign: 'left', border: 'none', borderRight: '1px solid var(--rule-hairline)', borderBottom: '1px solid var(--rule-hairline)' }}
                  onClick={() => onSelectRaga(r.id)}
                >
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                    {r.name} {r.isCustom ? '(Custom)' : ''}
                  </div>
                  <div style={{ fontSize: '0.74rem', opacity: 0.8 }}>{r.thaat} · {r.prahar}</div>
                  <div className="mono" style={{ fontSize: '0.71rem', opacity: 0.78 }}>
                    {r.swaras.map((s) => SWARAS[s].short).join(' ')}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="ledger-section" style={{ borderBottom: 'none' }} aria-label="Custom raga builder">
          <div className="zone-header">
            <h2 className="zone-title">Create Custom Raga</h2>
            <span className="zone-meta">Sa is fixed root</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px', gap: 8 }}>
            <input
              type="text"
              className="field-input"
              placeholder="New Raga name"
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

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 4 }}>
            {SWARAS.map((s) => {
              const on = customSwaras.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`ledger-key ${on ? 'is-selected' : ''}`}
                  onClick={() => toggleCustomSwara(s.id)}
                  disabled={s.id === 0}
                >
                  {s.short}
                </button>
              );
            })}
          </div>

          <div>
            <button
              type="button"
              className="btn-primary"
              onClick={handleCreateCustom}
              disabled={!customName.trim()}
            >
              <Plus size={14} />
              <span>Save &amp; Load Custom Raga</span>
            </button>
          </div>
        </section>
      </div>

      <section className="ledger-section" style={{ borderBottom: 'none' }} aria-label="Shruti microtonal fine tuning">
        <div className="zone-header">
          <div>
            <h2 className="zone-title">Shruti Micro-Tuning · {activeRaga.name}</h2>
            <span className="zone-sub">
              Hold any Swara button to audition · Just Intonation + custom cents offset
            </span>
          </div>
          <button type="button" className="btn-secondary" onClick={onResetShruti}>
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', borderTop: '1px solid var(--rule-hairline)' }}>
          {SWARAS.map((s) => {
            const inRaga = activeRaga.swaras.includes(s.id);
            const offset = shrutiOffsets[s.id] ?? 0;
            return (
              <div
                key={s.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '72px 1fr 60px',
                  alignItems: 'center',
                  gap: 10,
                  padding: '6px 4px',
                  borderBottom: '1px solid var(--rule-hairline)',
                  opacity: inRaga ? 1 : 0.48
                }}
              >
                <button
                  type="button"
                  className={`ledger-key ${inRaga ? 'is-selected' : ''}`}
                  style={{ padding: '4px 6px', fontSize: '0.8rem' }}
                  onPointerDown={() => onAuditionSwara(s.id)}
                  onPointerUp={() => onAuditionStop(s.id)}
                  onPointerLeave={() => onAuditionStop(s.id)}
                >
                  {s.short}
                </button>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem' }}>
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

                <span className="mono" style={{ fontSize: '0.8rem', fontWeight: 600, textAlign: 'right' }}>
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

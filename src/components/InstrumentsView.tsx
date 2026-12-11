import { useEffect, useRef, useState } from 'react';
import { SWARAS, TANPURA_TUNINGS } from '../data/musicTheory';
import type { BolType, RagaDef, TanpuraConfig, TanpuraTimbre, TanpuraTuningId } from '../types/studio';

interface InstrumentsViewProps {
  raga: RagaDef;
  tanpura1: TanpuraConfig;
  tanpura2: TanpuraConfig;
  onUpdateTanpura: (which: 1 | 2, patch: Partial<TanpuraConfig>) => void;
  swarmandalStrings: { label: string; semitone: number }[];
  lastPluckedString: number | null;
  onPluckSwarmandal: (index: number) => void;
  onStrumSwarmandal: () => void;
  onHarmoniumNoteOn: (semi: number) => void;
  onHarmoniumNoteOff: (semi: number) => void;
  autoLehra: boolean;
  onToggleAutoLehra: (val: boolean) => void;
  harmoniumOctave: -1 | 0 | 1;
  onChangeHarmoniumOctave: (oct: -1 | 0 | 1) => void;
  onPlayTablaBol: (bol: BolType) => void;
  onPlayManjeera: () => void;
}

const HARMONIUM_NOTES = [
  { semi: 0, label: 'Sa', komal: false, keyHint: 'A' },
  { semi: 1, label: 're', komal: true, keyHint: 'W' },
  { semi: 2, label: 'Re', komal: false, keyHint: 'S' },
  { semi: 3, label: 'ga', komal: true, keyHint: 'E' },
  { semi: 4, label: 'Ga', komal: false, keyHint: 'D' },
  { semi: 5, label: 'ma', komal: false, keyHint: 'F' },
  { semi: 6, label: 'Ma', komal: true, keyHint: 'T' },
  { semi: 7, label: 'Pa', komal: false, keyHint: 'G' },
  { semi: 8, label: 'dha', komal: true, keyHint: 'Y' },
  { semi: 9, label: 'Dha', komal: false, keyHint: 'H' },
  { semi: 10, label: 'ni', komal: true, keyHint: 'U' },
  { semi: 11, label: 'Ni', komal: false, keyHint: 'J' },
  { semi: 12, label: "Sa'", komal: false, keyHint: 'K' }
];

const TABLA_PADS: BolType[] = [
  'Dha', 'Dhin', 'Na', 'Ta', 'Tin', 'Ge', 'Ke', 'Tun', 'Kat', 'Ti', 'Ra', 'Ki'
];

export function InstrumentsView({
  raga,
  tanpura1,
  tanpura2,
  onUpdateTanpura,
  swarmandalStrings,
  lastPluckedString,
  onPluckSwarmandal,
  onStrumSwarmandal,
  onHarmoniumNoteOn,
  onHarmoniumNoteOff,
  autoLehra,
  onToggleAutoLehra,
  harmoniumOctave,
  onChangeHarmoniumOctave,
  onPlayTablaBol,
  onPlayManjeera
}: InstrumentsViewProps) {
  const [pressedKeys, setPressedKeys] = useState<Set<number>>(new Set());
  const [selectedTanpura, setSelectedTanpura] = useState<1 | 2>(1);
  const strummingRef = useRef(false);

  useEffect(() => {
    const keyMap = new Map<string, number>();
    HARMONIUM_NOTES.forEach((n) => keyMap.set(n.keyHint.toLowerCase(), n.semi));

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.repeat ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const semi = keyMap.get(e.key.toLowerCase());
      if (semi !== undefined) {
        onHarmoniumNoteOn(semi);
        setPressedKeys((prev) => new Set(prev).add(semi));
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const semi = keyMap.get(e.key.toLowerCase());
      if (semi !== undefined) {
        onHarmoniumNoteOff(semi);
        setPressedKeys((prev) => {
          const next = new Set(prev);
          next.delete(semi);
          return next;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [onHarmoniumNoteOn, onHarmoniumNoteOff]);

  const activeTanpuraCfg = selectedTanpura === 1 ? tanpura1 : tanpura2;
  const activeTuning = TANPURA_TUNINGS[activeTanpuraCfg.tuning];

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <section className="ledger-section" aria-label="Playable harmonium keyboard">
        <div className="zone-header" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 className="zone-title">Playable Harmonium</h2>
            <span className="zone-sub">
              Brass-outlined keys belong to {raga.name} · Hold click or keyboard A–K
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', fontWeight: 500 }}>
              <input
                type="checkbox"
                checked={autoLehra}
                onChange={(e) => onToggleAutoLehra(e.target.checked)}
              />
              <span>Auto Lehra on Play</span>
            </label>
            <div style={{ display: 'flex', gap: 3 }}>
              {([-1, 0, 1] as const).map((oct) => (
                <button
                  key={oct}
                  type="button"
                  className={`ledger-key ${harmoniumOctave === oct ? 'is-selected' : ''}`}
                  style={{ padding: '4px 8px', fontSize: '0.76rem' }}
                  onClick={() => onChangeHarmoniumOctave(oct)}
                >
                  {oct === -1 ? 'Oct -1' : oct === 0 ? 'Oct 0' : 'Oct +1'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="harmonium-keys">
          {HARMONIUM_NOTES.map((note) => {
            const inRaga = raga.swaras.includes(note.semi % 12);
            const isPressed = pressedKeys.has(note.semi);

            return (
              <button
                key={note.semi}
                type="button"
                className={`harmonium-key ${note.komal ? 'is-komal' : ''} ${
                  inRaga ? 'is-in-raga' : ''
                } ${isPressed ? 'is-pressed' : ''}`}
                onPointerDown={() => {
                  onHarmoniumNoteOn(note.semi);
                  setPressedKeys((prev) => new Set(prev).add(note.semi));
                }}
                onPointerUp={() => {
                  onHarmoniumNoteOff(note.semi);
                  setPressedKeys((prev) => {
                    const next = new Set(prev);
                    next.delete(note.semi);
                    return next;
                  });
                }}
                onPointerLeave={() => {
                  if (pressedKeys.has(note.semi)) {
                    onHarmoniumNoteOff(note.semi);
                    setPressedKeys((prev) => {
                      const next = new Set(prev);
                      next.delete(note.semi);
                      return next;
                    });
                  }
                }}
              >
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{note.label}</span>
                <span className="mono" style={{ fontSize: '0.7rem', opacity: 0.72 }}>
                  {note.keyHint}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="two-col-ruled">
        <section className="ledger-section" aria-label="Swarmandal tuned harp">
          <div className="zone-header">
            <div>
              <h2 className="zone-title">Swarmandal ({raga.name})</h2>
              <span className="zone-sub">Click or drag pointer across strings to strum</span>
            </div>
            <button type="button" className="btn-primary" onClick={onStrumSwarmandal}>
              Strum All
            </button>
          </div>

          <div
            className="swarmandal-board"
            onPointerUp={() => {
              strummingRef.current = false;
            }}
            onPointerLeave={() => {
              strummingRef.current = false;
            }}
          >
            {swarmandalStrings.map((str, idx) => (
              <button
                key={`${str.label}-${idx}`}
                type="button"
                className={`swarmandal-string ${lastPluckedString === idx ? 'is-plucked' : ''}`}
                onPointerDown={() => {
                  strummingRef.current = true;
                  onPluckSwarmandal(idx);
                }}
                onPointerEnter={() => {
                  if (strummingRef.current) onPluckSwarmandal(idx);
                }}
              >
                <span className="mono" style={{ fontSize: '0.76rem', fontWeight: 600 }}>
                  {str.label}
                </span>
                <span className="string-wire" aria-hidden="true" />
                <span className="mono" style={{ fontSize: '0.7rem', opacity: 0.7, textAlign: 'right' }}>
                  S{idx + 1}
                </span>
              </button>
            ))}
          </div>
        </section>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <section className="ledger-section" aria-label="Tanpura string and jawari tuning">
            <div className="zone-header">
              <h2 className="zone-title">Tanpura String &amp; Jawari</h2>
              <div style={{ display: 'flex', gap: 4 }}>
                {([1, 2] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    className={`ledger-key ${selectedTanpura === w ? 'is-selected' : ''}`}
                    style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                    onClick={() => setSelectedTanpura(w)}
                  >
                    Tanpura {w}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label
                  htmlFor="tanpura-tuning-select"
                  style={{ display: 'block', fontSize: '0.76rem', fontWeight: 500, marginBottom: 4 }}
                >
                  String Tuning
                </label>
                <select
                  id="tanpura-tuning-select"
                  className="field-select"
                  value={activeTanpuraCfg.tuning}
                  onChange={(e) =>
                    onUpdateTanpura(selectedTanpura, { tuning: e.target.value as TanpuraTuningId })
                  }
                >
                  {(Object.keys(TANPURA_TUNINGS) as TanpuraTuningId[]).map((tid) => (
                    <option key={tid} value={tid}>
                      {TANPURA_TUNINGS[tid].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="tanpura-timbre-select"
                  style={{ display: 'block', fontSize: '0.76rem', fontWeight: 500, marginBottom: 4 }}
                >
                  Timbre Profile
                </label>
                <select
                  id="tanpura-timbre-select"
                  className="field-select"
                  value={activeTanpuraCfg.timbre}
                  onChange={(e) =>
                    onUpdateTanpura(selectedTanpura, { timbre: e.target.value as TanpuraTimbre })
                  }
                >
                  <option value="male">Concert Male</option>
                  <option value="female">Concert Female</option>
                  <option value="kharaj">Deep Kharaj</option>
                  <option value="warm">Warm Acoustic</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label
                  htmlFor="tanpura-speed"
                  style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 500 }}
                >
                  <span>Loop Duration</span>
                  <span className="mono">{activeTanpuraCfg.cycleSeconds.toFixed(1)}s</span>
                </label>
                <input
                  id="tanpura-speed"
                  type="range"
                  min={25}
                  max={75}
                  value={Math.round(activeTanpuraCfg.cycleSeconds * 10)}
                  onChange={(e) =>
                    onUpdateTanpura(selectedTanpura, { cycleSeconds: Number(e.target.value) / 10 })
                  }
                />
              </div>

              <div>
                <label
                  htmlFor="tanpura-jawari"
                  style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', fontWeight: 500 }}
                >
                  <span>Jawari Brightness</span>
                  <span className="mono">{Math.round(activeTanpuraCfg.jawari * 100)}%</span>
                </label>
                <input
                  id="tanpura-jawari"
                  type="range"
                  min={10}
                  max={100}
                  value={Math.round(activeTanpuraCfg.jawari * 100)}
                  onChange={(e) =>
                    onUpdateTanpura(selectedTanpura, { jawari: Number(e.target.value) / 100 })
                  }
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {activeTuning.labels.map((lbl, idx) => (
                <div
                  key={`${lbl}-${idx}`}
                  style={{ display: 'grid', gridTemplateColumns: '115px 1fr 40px', alignItems: 'center', gap: 8 }}
                >
                  <span style={{ fontSize: '0.78rem', fontWeight: 500 }}>
                    Str {idx + 1}: {lbl}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    aria-label={`String ${idx + 1} gain`}
                    value={Math.round((activeTanpuraCfg.stringGains[idx] ?? 0.85) * 100)}
                    onChange={(e) => {
                      const next = [...activeTanpuraCfg.stringGains] as [
                        number,
                        number,
                        number,
                        number,
                        number
                      ];
                      next[idx] = Number(e.target.value) / 100;
                      onUpdateTanpura(selectedTanpura, { stringGains: next });
                    }}
                  />
                  <span className="mono" style={{ fontSize: '0.74rem', textAlign: 'right' }}>
                    {Math.round((activeTanpuraCfg.stringGains[idx] ?? 0.85) * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="ledger-section" style={{ borderBottom: 'none' }} aria-label="Manual tabla and manjeera pads">
            <div className="zone-header">
              <h2 className="zone-title">Manual Tabla &amp; Manjeera Pads</h2>
              <button type="button" className="btn-secondary" onClick={onPlayManjeera}>
                Strike Manjeera
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
              {TABLA_PADS.map((bol) => (
                <button
                  key={bol}
                  type="button"
                  className="ledger-key"
                  style={{ padding: '9px 6px' }}
                  onClick={() => onPlayTablaBol(bol)}
                >
                  {bol}
                </button>
              ))}
            </div>
            <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
              Vadi: {SWARAS[raga.vadi]?.short} · Samvadi: {SWARAS[raga.samvadi]?.short} (Dayan tuned to tonic Sa)
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

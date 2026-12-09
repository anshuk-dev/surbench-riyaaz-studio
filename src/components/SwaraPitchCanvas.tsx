import { Mic, MicOff } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { BASE_PITCHES, SWARAS, getSwaraFrequency } from '../data/musicTheory';
import type { PitchReading, RagaDef } from '../types/studio';

interface SwaraPitchCanvasProps {
  saHz: number;
  pitchIndex: number;
  raga: RagaDef;
  shrutiOffsets: Record<number, number>;
  micEnabled: boolean;
  micError: string | null;
  onToggleMic: () => void;
  pitchReading: PitchReading | null;
}

interface TrailSample {
  t: number;
  centsFromSa: number | null;
  inTune: boolean;
}

export function SwaraPitchCanvas({
  saHz,
  pitchIndex,
  raga,
  shrutiOffsets,
  micEnabled,
  micError,
  onToggleMic,
  pitchReading
}: SwaraPitchCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const trailRef = useRef<TrailSample[]>([]);
  const latestReadingRef = useRef<PitchReading | null>(null);
  const saHzRef = useRef(saHz);
  const ragaRef = useRef(raga);
  const shrutiRef = useRef(shrutiOffsets);

  latestReadingRef.current = pitchReading;
  saHzRef.current = saHz;
  ragaRef.current = raga;
  shrutiRef.current = shrutiOffsets;

  // 60fps Canvas pitch contour plotter
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const windowMs = 6500;

    const render = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(240, Math.floor(rect.width));
      const h = Math.max(150, Math.floor(rect.height));

      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Record current reading sample into rolling 6.5s history
      const r = latestReadingRef.current;
      let centsFromSa: number | null = null;
      if (r && r.frequency > 0) {
        let raw = 1200 * Math.log2(r.frequency / saHzRef.current);
        // Fold octave neatly into [-100, 1300] so Sa..Sa' fits inside the staff
        while (raw < -150) raw += 1200;
        while (raw > 1350) raw -= 1200;
        centsFromSa = raw;
      }

      trailRef.current.push({
        t: now,
        centsFromSa,
        inTune: Boolean(r && Math.abs(r.cents) <= 9)
      });

      // Prune old samples
      const cutoff = now - windowMs;
      while (trailRef.current.length > 0 && trailRef.current[0].t < cutoff) {
        trailRef.current.shift();
      }

      // Clear background
      ctx.fillStyle = '#EFEADF';
      ctx.fillRect(0, 0, w, h);

      const padTop = 14;
      const padBottom = 14;
      const leftLabelW = 36;
      const plotW = w - leftLabelW - 10;
      const plotH = h - padTop - padBottom;

      const centsToY = (c: number) => {
        const clamped = Math.max(-100, Math.min(1300, c));
        const norm = (clamped - -100) / 1400;
        return padTop + plotH * (1 - norm);
      };

      // Draw Raga swara horizontal staff lines (0..1200 cents)
      const activeRaga = ragaRef.current;
      const offsets = shrutiRef.current;
      const staffNotes = [
        ...SWARAS.map((s) => ({
          id: s.id,
          label: s.short,
          cents: s.justCents + (offsets[s.id] ?? 0)
        })),
        { id: 0, label: "Sa'", cents: 1200 }
      ];

      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textBaseline = 'middle';

      staffNotes.forEach((n, idx) => {
        const isSa = n.id === 0;
        const inRaga = activeRaga.swaras.includes(n.id);
        if (!inRaga && !isSa) return;

        const y = centsToY(n.cents);
        ctx.beginPath();
        ctx.moveTo(leftLabelW, y);
        ctx.lineTo(w - 10, y);
        ctx.strokeStyle = isSa ? 'rgba(185, 28, 28, 0.42)' : 'rgba(31, 25, 21, 0.14)';
        ctx.lineWidth = isSa ? 1.2 : 1;
        ctx.stroke();

        ctx.fillStyle = isSa ? '#B91C1C' : '#4E4237';
        ctx.fillText(n.label, 6, y);

        // Subtle shruti tick for vadi
        if (idx < 12 && n.id === activeRaga.vadi) {
          ctx.fillStyle = '#B45309';
          ctx.fillRect(leftLabelW - 4, y - 1.5, 4, 3);
        }
      });

      // Draw continuous contour trail
      const samples = trailRef.current;
      let drawing = false;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        if (s.centsFromSa === null) {
          if (drawing) {
            ctx.stroke();
            drawing = false;
          }
          continue;
        }
        const x = leftLabelW + ((s.t - cutoff) / windowMs) * plotW;
        const y = centsToY(s.centsFromSa);

        if (!drawing) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.strokeStyle = s.inTune ? '#15803D' : '#B45309';
          drawing = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      if (drawing) {
        ctx.stroke();
      }

      // Draw live pitch marker dot at right edge
      const last = samples[samples.length - 1];
      if (last && last.centsFromSa !== null) {
        const y = centsToY(last.centsFromSa);
        ctx.beginPath();
        ctx.arc(leftLabelW + plotW - 2, y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = last.inTune ? '#15803D' : '#B45309';
        ctx.fill();
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const pitchInfo = BASE_PITCHES[pitchIndex];
  const isLocked = Boolean(pitchReading && Math.abs(pitchReading.cents) <= 9);
  const needleOffsetPct = pitchReading
    ? Math.max(4, Math.min(96, 50 + pitchReading.cents * 0.92))
    : 50;

  // Keep reference frequency computed cleanly for aria metadata
  const saDisplayHz = getSwaraFrequency(saHz, 0, shrutiOffsets);

  return (
    <div className="contour-zone">
      <div className="zone-header">
        <div>
          <h2 className="zone-title">Swara Intonation Contour</h2>
          <span className="zone-sub mono">
            Sa = {pitchInfo.note} ({saDisplayHz.toFixed(1)} Hz) · {raga.name} staff
          </span>
        </div>

        <button
          type="button"
          className={micEnabled ? 'btn-primary' : 'btn-secondary'}
          onClick={onToggleMic}
          aria-pressed={micEnabled}
        >
          {micEnabled ? <Mic size={14} /> : <MicOff size={14} />}
          <span>{micEnabled ? 'Mic Listening' : 'Enable Mic'}</span>
        </button>
      </div>

      {micError ? (
        <div style={{ fontSize: '0.84rem', color: 'var(--signal-sam)', padding: '8px 0' }}>
          {micError}
        </div>
      ) : (
        <>
          <div className="contour-readout">
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <span className={`contour-swara ${isLocked ? 'is-locked' : ''}`}>
                {pitchReading ? pitchReading.swaraShort : '—'}
              </span>
              <span style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
                {pitchReading
                  ? `${pitchReading.swaraName} · ${pitchReading.westernNote}`
                  : micEnabled
                    ? 'Sing or play into mic to plot contour'
                    : 'Enable Mic for live swara pitch trace'}
              </span>
            </div>
            <span
              className="mono"
              style={{
                fontSize: '0.84rem',
                fontWeight: 600,
                color: pitchReading
                  ? isLocked
                    ? 'var(--signal-pitch)'
                    : 'var(--accent-brass)'
                  : 'var(--ink-muted)'
              }}
            >
              {pitchReading
                ? `${pitchReading.frequency.toFixed(1)} Hz (${pitchReading.cents >= 0 ? '+' : ''}${Math.round(pitchReading.cents)}c)`
                : '0.0 Hz'}
            </span>
          </div>

          <canvas
            ref={canvasRef}
            className="contour-canvas"
            aria-label="Rolling live swara intonation graph"
          />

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
  );
}

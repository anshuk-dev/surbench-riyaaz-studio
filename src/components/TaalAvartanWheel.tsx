import type { BolType, TaalDef } from '../types/studio';

interface TaalAvartanWheelProps {
  taal: TaalDef;
  activeMatra: number;
  cycleCount: number;
  bpm: number;
  isPlaying: boolean;
  onStrikeBol: (bol: BolType) => void;
}

export function TaalAvartanWheel({
  taal,
  activeMatra,
  cycleCount,
  bpm,
  isPlaying,
  onStrikeBol
}: TaalAvartanWheelProps) {
  const size = 216;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 82;
  const total = taal.matras;

  const currentBeat = taal.beats[activeMatra] ?? taal.beats[0];
  const sweepAngle = isPlaying ? (activeMatra / total) * Math.PI * 2 - Math.PI / 2 : -Math.PI / 2;
  const handX = cx + Math.cos(sweepAngle) * (radius - 16);
  const handY = cy + Math.sin(sweepAngle) * (radius - 16);

  return (
    <div className="avartan-zone">
      <div className="zone-header">
        <div>
          <h2 className="zone-title">
            Taal Avartan · {taal.name}
          </h2>
          <span className="zone-sub mono">
            {taal.matras} matras ({taal.vibhagPattern.join('-')})
          </span>
        </div>
        <span className="zone-meta mono">
          {isPlaying ? `Cycle ${cycleCount} · ${bpm} BPM` : `Ready · ${bpm} BPM`}
        </span>
      </div>

      <div className="avartan-stage">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="avartan-svg"
          role="img"
          aria-label={`${taal.name} circular rhythmic cycle`}
        >
          {/* Outer and inner calibrated rings */}
          <circle cx={cx} cy={cy} r={radius} fill="none" stroke="var(--rule-strong)" strokeWidth="1" />
          <circle cx={cx} cy={cy} r={radius - 26} fill="none" stroke="var(--rule-hairline)" strokeWidth="1" />

          {/* Active radial phase hand */}
          <line
            x1={cx}
            y1={cy}
            x2={handX}
            y2={handY}
            stroke={currentBeat?.marker === 'sam' && isPlaying ? 'var(--signal-sam)' : 'var(--accent-brass)'}
            strokeWidth={isPlaying ? '2' : '1'}
            strokeOpacity={isPlaying ? '1' : '0.45'}
          />
          <circle
            cx={cx}
            cy={cy}
            r="3"
            fill={isPlaying ? 'var(--ink-primary)' : 'var(--rule-strong)'}
          />

          {/* Radial Matra nodes */}
          {taal.beats.map((b, idx) => {
            const angle = (idx / total) * Math.PI * 2 - Math.PI / 2;
            const nx = cx + Math.cos(angle) * radius;
            const ny = cy + Math.sin(angle) * radius;
            const lx = cx + Math.cos(angle) * (radius + 17);
            const ly = cy + Math.sin(angle) * (radius + 17);

            const isCurrent = isPlaying && activeMatra === idx;
            const isSam = b.marker === 'sam';
            const isKhali = b.marker === 'khali';
            const isTali = b.marker === 'tali';

            const nodeR = isCurrent ? 8 : isSam ? 7 : isTali || isKhali ? 5.5 : 3.5;
            const fill = isCurrent
              ? isSam
                ? 'var(--signal-sam)'
                : 'var(--accent-brass)'
              : isKhali
                ? 'var(--surface-ground)'
                : isSam
                  ? 'var(--signal-sam)'
                  : isTali
                    ? 'var(--ink-primary)'
                    : 'var(--surface-stone)';
            const stroke = isCurrent
              ? isSam
                ? 'var(--signal-sam)'
                : 'var(--accent-brass)'
              : isSam
                ? 'var(--signal-sam)'
                : isKhali || isTali
                  ? 'var(--ink-primary)'
                  : 'var(--rule-strong)';

            return (
              <g
                key={b.matra}
                className="avartan-node"
                onClick={() => onStrikeBol(b.bol)}
                role="button"
                tabIndex={0}
                aria-label={`Beat ${b.matra}: ${b.bol}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onStrikeBol(b.bol);
                  }
                }}
              >
                <circle
                  cx={nx}
                  cy={ny}
                  r={nodeR}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isKhali ? '1.75' : '1'}
                />
                {(b.marker || total <= 12 || isCurrent) && (
                  <text
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="avartan-label mono"
                    fill={
                      isCurrent
                        ? 'var(--ink-primary)'
                        : isSam
                          ? 'var(--signal-sam)'
                          : 'var(--ink-muted)'
                    }
                    fontWeight={isCurrent || isSam ? '600' : '400'}
                  >
                    {isSam ? '×' : isKhali ? '0' : b.matra}
                  </text>
                )}
              </g>
            );
          })}

          {/* Center active Bol readout */}
          <text
            x={cx}
            y={cy - 12}
            textAnchor="middle"
            className="avartan-center-bol"
            fill={currentBeat?.marker === 'sam' && isPlaying ? 'var(--signal-sam)' : 'var(--ink-primary)'}
          >
            {currentBeat?.bol ?? 'Dha'}
          </text>
          <text x={cx} y={cy + 20} textAnchor="middle" className="avartan-center-sub mono" fill="var(--ink-muted)">
            {isPlaying ? `Matra ${currentBeat?.matra}` : 'Tap node'}
          </text>
        </svg>

        {/* Ruled Vibhag Notation Strip */}
        <div className="vibhag-ledger" role="list" aria-label={`${taal.name} notation ledger`}>
          {taal.beats.map((b, idx) => {
            const isCurrent = isPlaying && activeMatra === idx;
            const isSam = b.marker === 'sam';
            const mark =
              b.marker === 'sam'
                ? '×'
                : b.marker === 'khali'
                  ? '0'
                  : b.marker === 'tali'
                    ? `${b.taliNumber ?? ''}`
                    : '';

            return (
              <button
                key={b.matra}
                type="button"
                role="listitem"
                onClick={() => onStrikeBol(b.bol)}
                className={`ledger-beat ${b.vibhagStart && idx > 0 ? 'is-vibhag-sep' : ''} ${
                  idx === 0 ? 'is-first-beat' : ''
                } ${isCurrent ? 'is-active' : ''} ${isSam ? 'is-sam' : ''}`}
              >
                <span className="ledger-bol">{b.bol}</span>
                <span className="ledger-meta mono">
                  {b.matra}
                  {mark ? ` ${mark}` : ''}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

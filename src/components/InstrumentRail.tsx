import { Play, RefreshCw, SlidersHorizontal, Square, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { BASE_PITCHES } from '../data/musicTheory';
import type { InstrumentChannelState, InstrumentId } from '../types/studio';

interface InstrumentRailProps {
  sessionName: string;
  ragaName: string;
  taalName: string;
  pitchIndex: number;
  saHz: number;
  bpm: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  channels: Record<InstrumentId, InstrumentChannelState>;
  onUpdateChannel: (id: InstrumentId, patch: Partial<InstrumentChannelState>) => void;
  activeTanpuraString: { 1: number; 2: number };
  appVersion: string;
  isOnline: boolean;
  checkingUpdate: boolean;
  updateStatusText: string | null;
  onCheckUpdates: () => void;
}

const CHANNEL_ORDER: InstrumentId[] = [
  'tanpura1',
  'tanpura2',
  'tabla',
  'harmonium',
  'swarmandal',
  'manjeera'
];

export function InstrumentRail({
  sessionName,
  ragaName,
  taalName,
  pitchIndex,
  saHz,
  bpm,
  isPlaying,
  onTogglePlay,
  channels,
  onUpdateChannel,
  activeTanpuraString,
  appVersion,
  isOnline,
  checkingUpdate,
  updateStatusText,
  onCheckUpdates
}: InstrumentRailProps) {
  const [expandedPan, setExpandedPan] = useState<InstrumentId | null>(null);
  const [mobileMixerOpen, setMobileMixerOpen] = useState(false);
  const pitchInfo = BASE_PITCHES[pitchIndex];
  const sessionMatchesCombo =
    sessionName.toLowerCase().includes(ragaName.toLowerCase()) &&
    sessionName.toLowerCase().includes(taalName.toLowerCase());
  const masterSub = sessionMatchesCombo
    ? `Key ${pitchInfo.note} (${pitchInfo.hindustani}) · Active Mix`
    : `${ragaName} · ${taalName}`;

  return (
    <aside className="rail" aria-label="Accompaniment mixer and transport">
      <div className="rail-header">
        <div>
          <h1 className="brand-title">SurBench</h1>
          <span className="brand-sub">Acoustic Riyaaz Workbench</span>
        </div>
        <span className="free-tag mono">v{appVersion}</span>
      </div>

      <div className="master-strip">
        <div className="master-row">
          <div style={{ minWidth: 0 }}>
            <div className="master-session-name" title={sessionName}>
              {sessionName || 'Untitled Session'}
            </div>
            <div className="master-meta">{masterSub}</div>
          </div>
          <button
            type="button"
            className={`btn-transport ${isPlaying ? 'is-playing' : ''}`}
            onClick={onTogglePlay}
            aria-pressed={isPlaying}
          >
            {isPlaying ? <Square size={14} /> : <Play size={14} />}
            <span>{isPlaying ? 'Stop' : 'Start'}</span>
          </button>
        </div>

        <div className="master-row master-meta mono" style={{ fontSize: '0.76rem' }}>
          <span>
            Sa {pitchInfo.note} · {saHz.toFixed(1)} Hz
          </span>
          <span>{bpm} BPM · Space</span>
        </div>
      </div>

      {/* Compact mobile instrument bar */}
      <div className="mobile-mixer-bar">
        <div className="mobile-inst-chips">
          {CHANNEL_ORDER.map((id) => {
            const ch = channels[id];
            return (
              <button
                key={id}
                type="button"
                className={`mobile-inst-chip ${ch.enabled && !ch.muted ? 'is-on' : ''}`}
                onClick={() => onUpdateChannel(id, { enabled: !ch.enabled })}
                aria-pressed={ch.enabled}
              >
                {ch.name}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          className="mobile-mixer-toggle"
          onClick={() => setMobileMixerOpen((v) => !v)}
          aria-expanded={mobileMixerOpen}
        >
          <SlidersHorizontal size={13} />
          <span>{mobileMixerOpen ? 'Hide' : 'Mixer'}</span>
        </button>
      </div>

      <div className={`channel-list ${mobileMixerOpen ? 'is-mobile-open' : ''}`}>
        {CHANNEL_ORDER.map((id) => {
          const ch = channels[id];
          const isTanpura = id === 'tanpura1' || id === 'tanpura2';
          const stringPulse =
            id === 'tanpura1'
              ? activeTanpuraString[1]
              : id === 'tanpura2'
                ? activeTanpuraString[2]
                : -1;

          return (
            <div
              key={id}
              className={`channel-row ${ch.enabled ? 'is-enabled' : ''} ${ch.muted ? 'is-muted' : ''}`}
            >
              <div className="channel-top">
                <button
                  type="button"
                  className="channel-toggle"
                  onClick={() => onUpdateChannel(id, { enabled: !ch.enabled })}
                  aria-pressed={ch.enabled}
                >
                  <span className="channel-indicator" aria-hidden="true" />
                  <span style={{ minWidth: 0 }}>
                    <span className="channel-name">{ch.name}</span>
                    <span className="channel-sub">{ch.subtitle}</span>
                  </span>
                </button>

                {/* Live 4-string pluck ticks for Tanpura channels */}
                {isTanpura && (
                  <div className="tanpura-ticks" aria-hidden="true">
                    {[0, 1, 2, 3].map((sIdx) => (
                      <span
                        key={sIdx}
                        className={`tanpura-tick ${
                          ch.enabled && isPlaying && stringPulse === sIdx ? 'is-struck' : ''
                        }`}
                      />
                    ))}
                  </div>
                )}

                <div className="channel-actions">
                  <button
                    type="button"
                    className={`icon-btn ${ch.muted ? 'is-active' : ''}`}
                    onClick={() => onUpdateChannel(id, { muted: !ch.muted })}
                    aria-label={ch.muted ? `Unmute ${ch.name}` : `Mute ${ch.name}`}
                    aria-pressed={ch.muted}
                  >
                    {ch.muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                  </button>
                  <button
                    type="button"
                    className={`icon-btn ${expandedPan === id ? 'is-active' : ''}`}
                    onClick={() => setExpandedPan(expandedPan === id ? null : id)}
                    aria-label={`Balance pan for ${ch.name}`}
                    aria-expanded={expandedPan === id}
                  >
                    <SlidersHorizontal size={12} />
                  </button>
                </div>
              </div>

              <div className="channel-sliders">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(ch.volume * 100)}
                  aria-label={`${ch.name} volume`}
                  onChange={(e) =>
                    onUpdateChannel(id, { volume: Number(e.target.value) / 100 })
                  }
                />
                <span className="mono" style={{ fontSize: '0.74rem', textAlign: 'right' }}>
                  {Math.round(ch.volume * 100)}%
                </span>
              </div>

              {expandedPan === id && (
                <div className="pan-row">
                  <span>Pan</span>
                  <input
                    type="range"
                    min={-100}
                    max={100}
                    value={Math.round(ch.pan * 100)}
                    aria-label={`${ch.name} stereo balance`}
                    onChange={(e) =>
                      onUpdateChannel(id, { pan: Number(e.target.value) / 100 })
                    }
                  />
                  <span className="mono" style={{ textAlign: 'right' }}>
                    {ch.pan === 0
                      ? 'C'
                      : ch.pan < 0
                        ? `L${Math.abs(Math.round(ch.pan * 100))}`
                        : `R${Math.round(ch.pan * 100)}`}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="rail-footer">
        <div className="rail-footer-row">
          <span className="mono" style={{ fontSize: '0.73rem', color: 'var(--rail-secondary)' }}>
            {isOnline ? 'Online' : 'Offline'} · v{appVersion}
          </span>
          <button
            type="button"
            className="rail-update-btn"
            onClick={onCheckUpdates}
            disabled={checkingUpdate}
          >
            <RefreshCw size={12} />
            <span>{checkingUpdate ? 'Checking...' : 'Check Update'}</span>
          </button>
        </div>
        {updateStatusText && (
          <div style={{ fontSize: '0.72rem', color: '#e6b46c', marginTop: 4 }}>
            {updateStatusText}
          </div>
        )}
      </div>
    </aside>
  );
}

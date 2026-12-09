import type { BolType, PitchReading, RagaDef, TaalDef } from '../types/studio';
import { SwaraPitchCanvas } from './SwaraPitchCanvas';
import { TaalAvartanWheel } from './TaalAvartanWheel';

interface CalibrationStripProps {
  taal: TaalDef;
  activeMatra: number;
  cycleCount: number;
  bpm: number;
  isPlaying: boolean;
  saHz: number;
  pitchIndex: number;
  raga: RagaDef;
  shrutiOffsets: Record<number, number>;
  micEnabled: boolean;
  micError: string | null;
  onToggleMic: () => void;
  pitchReading: PitchReading | null;
  onStrikeBol: (bol: BolType) => void;
}

export function CalibrationStrip({
  taal,
  activeMatra,
  cycleCount,
  bpm,
  isPlaying,
  saHz,
  pitchIndex,
  raga,
  shrutiOffsets,
  micEnabled,
  micError,
  onToggleMic,
  pitchReading,
  onStrikeBol
}: CalibrationStripProps) {
  return (
    <section className="stage-split" aria-label="Live taal avartan cycle and swara pitch contour">
      <TaalAvartanWheel
        taal={taal}
        activeMatra={activeMatra}
        cycleCount={cycleCount}
        bpm={bpm}
        isPlaying={isPlaying}
        onStrikeBol={onStrikeBol}
      />

      <SwaraPitchCanvas
        saHz={saHz}
        pitchIndex={pitchIndex}
        raga={raga}
        shrutiOffsets={shrutiOffsets}
        micEnabled={micEnabled}
        micError={micError}
        onToggleMic={onToggleMic}
        pitchReading={pitchReading}
      />
    </section>
  );
}

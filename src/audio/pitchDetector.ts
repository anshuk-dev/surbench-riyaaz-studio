import { BASE_PITCHES, SWARAS, getSwaraFrequency } from '../data/musicTheory';
import type { PitchReading, RagaDef } from '../types/studio';

/**
 * Autocorrelation pitch detector tuned for Hindustani vocal & acoustic instrument range (70 Hz - 1100 Hz).
 * Uses normalized square difference (McLeod / YIN-inspired) for clean fundamental tracking.
 */
export function detectPitch(
  buffer: Float32Array,
  sampleRate: number,
  saHz: number,
  raga: RagaDef,
  shrutiOffsets: Record<number, number>
): { reading: PitchReading | null; rms: number } {
  const size = buffer.length;
  let rms = 0;
  for (let i = 0; i < size; i++) {
    rms += buffer[i] * buffer[i];
  }
  rms = Math.sqrt(rms / size);
  if (rms < 0.012) {
    return { reading: null, rms };
  }

  const minLag = Math.floor(sampleRate / 1100);
  const maxLag = Math.min(Math.floor(sampleRate / 65), Math.floor(size / 2));
  if (maxLag <= minLag) {
    return { reading: null, rms };
  }

  const nsdf = new Float32Array(maxLag + 1);
  let bestLag = -1;
  let bestVal = 0;

  for (let lag = minLag; lag <= maxLag; lag++) {
    let acf = 0;
    let divisor = 0;
    for (let i = 0; i < size - lag; i++) {
      const a = buffer[i];
      const b = buffer[i + lag];
      acf += a * b;
      divisor += a * a + b * b;
    }
    const val = divisor > 0 ? (2 * acf) / divisor : 0;
    nsdf[lag] = val;
  }

  // Find first strong peak above clarity threshold (avoids octave errors)
  const threshold = 0.78;
  let inPeak = false;
  let peakLag = -1;
  let peakVal = -1;

  for (let lag = minLag + 1; lag < maxLag - 1; lag++) {
    const v = nsdf[lag];
    if (v > threshold) {
      inPeak = true;
      if (v > peakVal) {
        peakVal = v;
        peakLag = lag;
      }
    } else if (inPeak) {
      bestLag = peakLag;
      bestVal = peakVal;
      break;
    }
    if (v > bestVal) {
      bestVal = v;
      bestLag = lag;
    }
  }

  if (bestLag <= 0 || bestVal < 0.68) {
    return { reading: null, rms };
  }

  // Parabolic interpolation around bestLag
  const y1 = nsdf[bestLag - 1] ?? nsdf[bestLag];
  const y2 = nsdf[bestLag];
  const y3 = nsdf[bestLag + 1] ?? nsdf[bestLag];
  const denom = y1 - 2 * y2 + y3;
  const shift = denom !== 0 ? (0.5 * (y1 - y3)) / denom : 0;
  const refinedLag = bestLag + Math.max(-0.5, Math.min(0.5, shift));
  const frequency = sampleRate / refinedLag;

  if (!Number.isFinite(frequency) || frequency < 65 || frequency > 1200) {
    return { reading: null, rms };
  }

  // Map frequency to nearest swara relative to Sa (using shruti offsets)
  let bestSwara = SWARAS[0];
  let bestCents = 0;
  let minAbsCents = Infinity;

  for (let oct = -2; oct <= 3; oct++) {
    for (const swara of SWARAS) {
      const targetHz = getSwaraFrequency(saHz, swara.id + oct * 12, shrutiOffsets);
      const cents = 1200 * Math.log2(frequency / targetHz);
      if (Math.abs(cents) < minAbsCents) {
        minAbsCents = Math.abs(cents);
        bestSwara = swara;
        bestCents = cents;
      }
    }
  }

  // Western note name (A4 = 440 reference for label)
  const midi = Math.round(69 + 12 * Math.log2(frequency / 440));
  const noteName = BASE_PITCHES[((midi % 12) + 12) % 12].note;
  const noteOctave = Math.floor(midi / 12) - 1;

  return {
    rms,
    reading: {
      frequency,
      swaraShort: bestSwara.short,
      swaraName: bestSwara.name,
      westernNote: `${noteName}${noteOctave}`,
      cents: Math.max(-50, Math.min(50, bestCents)),
      clarity: Math.min(1, bestVal),
      inRaga: raga.swaras.includes(bestSwara.id)
    }
  };
}

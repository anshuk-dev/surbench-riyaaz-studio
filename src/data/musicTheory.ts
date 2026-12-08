import type {
  BolType,
  FxState,
  InstrumentChannelState,
  InstrumentId,
  RagaDef,
  SessionPreset,
  SwaraDef,
  TaalDef,
  TanpuraConfig,
  TanpuraTuningId
} from '../types/studio';

export const BASE_PITCHES: { index: number; note: string; hindustani: string }[] = [
  { index: 0, note: 'C', hindustani: 'Safed 1' },
  { index: 1, note: 'C#', hindustani: 'Kali 1' },
  { index: 2, note: 'D', hindustani: 'Safed 2' },
  { index: 3, note: 'D#', hindustani: 'Kali 2' },
  { index: 4, note: 'E', hindustani: 'Safed 3' },
  { index: 5, note: 'F', hindustani: 'Safed 4' },
  { index: 6, note: 'F#', hindustani: 'Kali 3' },
  { index: 7, note: 'G', hindustani: 'Safed 5' },
  { index: 8, note: 'G#', hindustani: 'Kali 4' },
  { index: 9, note: 'A', hindustani: 'Safed 6' },
  { index: 10, note: 'A#', hindustani: 'Kali 5' },
  { index: 11, note: 'B', hindustani: 'Safed 7' }
];

// 12 chromatic swaras with traditional 22-shruti / Just Intonation defaults
export const SWARAS: SwaraDef[] = [
  { id: 0, short: 'Sa', name: 'Shadaj', justCents: 0, keyLabel: 'A' },
  { id: 1, short: 're', name: 'Komal Rishabh', justCents: 111.73, keyLabel: 'W' },
  { id: 2, short: 'Re', name: 'Shuddha Rishabh', justCents: 203.91, keyLabel: 'S' },
  { id: 3, short: 'ga', name: 'Komal Gandhar', justCents: 315.64, keyLabel: 'E' },
  { id: 4, short: 'Ga', name: 'Shuddha Gandhar', justCents: 386.31, keyLabel: 'D' },
  { id: 5, short: 'ma', name: 'Shuddha Madhyam', justCents: 498.04, keyLabel: 'F' },
  { id: 6, short: 'Ma', name: 'Tivra Madhyam', justCents: 590.22, keyLabel: 'T' },
  { id: 7, short: 'Pa', name: 'Pancham', justCents: 701.96, keyLabel: 'G' },
  { id: 8, short: 'dha', name: 'Komal Dhaivat', justCents: 813.69, keyLabel: 'Y' },
  { id: 9, short: 'Dha', name: 'Shuddha Dhaivat', justCents: 884.36, keyLabel: 'H' },
  { id: 10, short: 'ni', name: 'Komal Nishad', justCents: 996.09, keyLabel: 'U' },
  { id: 11, short: 'Ni', name: 'Shuddha Nishad', justCents: 1088.27, keyLabel: 'J' }
];

export const TANPURA_TUNINGS: Record<
  TanpuraTuningId,
  { label: string; intervalsSemis: number[]; labels: string[] }
> = {
  'pa-sa-sa-sa': {
    label: 'Pa · Sa · Sa · Sa (low)',
    intervalsSemis: [-5, 0, 0, -12],
    labels: ['Pa (low)', 'Sa (mid)', 'Sa (mid)', 'Sa (kharaj)']
  },
  'ma-sa-sa-sa': {
    label: 'Ma · Sa · Sa · Sa (low)',
    intervalsSemis: [-7, 0, 0, -12],
    labels: ['ma (low)', 'Sa (mid)', 'Sa (mid)', 'Sa (kharaj)']
  },
  'ni-sa-sa-sa': {
    label: 'Ni · Sa · Sa · Sa (low)',
    intervalsSemis: [-1, 0, 0, -12],
    labels: ['Ni (low)', 'Sa (mid)', 'Sa (mid)', 'Sa (kharaj)']
  },
  'sa-sa-sa-sa': {
    label: 'Sa · Sa · Sa · Sa (low)',
    intervalsSemis: [0, 0, 0, -12],
    labels: ['Sa (mid)', 'Sa (mid)', 'Sa (mid)', 'Sa (kharaj)']
  },
  'pa-sa-sa-sa-sa': {
    label: '5-String: Pa · Ni · Sa · Sa · Sa',
    intervalsSemis: [-5, -1, 0, 0, -12],
    labels: ['Pa', 'Ni', 'Sa', 'Sa', 'Kharaj Sa']
  }
};

export const TEMPO_PRESETS: { label: string; bpm: number }[] = [
  { label: 'Ati Vilambit', bpm: 36 },
  { label: 'Vilambit', bpm: 56 },
  { label: 'Madhya-Vilambit', bpm: 84 },
  { label: 'Madhya', bpm: 120 },
  { label: 'Madhya-Drut', bpm: 152 },
  { label: 'Drut', bpm: 196 },
  { label: 'Ati Drut', bpm: 248 }
];

export const DEFAULT_RAGAS: RagaDef[] = [
  {
    id: 'yaman',
    name: 'Yaman',
    thaat: 'Kalyan',
    prahar: 'Evening (6–9 PM)',
    swaras: [0, 2, 4, 6, 7, 9, 11],
    aroha: [11 - 12, 2, 4, 6, 9, 11, 12],
    avaroha: [12, 11, 9, 7, 6, 4, 2, 0],
    vadi: 4,
    samvadi: 11
  },
  {
    id: 'malkauns',
    name: 'Malkauns',
    thaat: 'Bhairavi',
    prahar: 'Late Night (12–3 AM)',
    swaras: [0, 3, 5, 8, 10],
    aroha: [0, 3, 5, 8, 10, 12],
    avaroha: [12, 10, 8, 5, 3, 0],
    vadi: 5,
    samvadi: 0
  },
  {
    id: 'bhairav',
    name: 'Bhairav',
    thaat: 'Bhairav',
    prahar: 'Early Morning (6–9 AM)',
    swaras: [0, 1, 4, 5, 7, 8, 11],
    aroha: [0, 1, 4, 5, 7, 8, 11, 12],
    avaroha: [12, 11, 8, 7, 5, 4, 1, 0],
    vadi: 8,
    samvadi: 1
  },
  {
    id: 'bhairavi',
    name: 'Bhairavi',
    thaat: 'Bhairavi',
    prahar: 'Morning / Finale',
    swaras: [0, 1, 3, 5, 7, 8, 10],
    aroha: [0, 1, 3, 5, 7, 8, 10, 12],
    avaroha: [12, 10, 8, 7, 5, 3, 1, 0],
    vadi: 5,
    samvadi: 0
  },
  {
    id: 'bhupali',
    name: 'Bhupali',
    thaat: 'Kalyan',
    prahar: 'Evening (6–9 PM)',
    swaras: [0, 2, 4, 7, 9],
    aroha: [0, 2, 4, 7, 9, 12],
    avaroha: [12, 9, 7, 4, 2, 0],
    vadi: 4,
    samvadi: 9
  },
  {
    id: 'bilawal',
    name: 'Alhaiya Bilawal',
    thaat: 'Bilawal',
    prahar: 'Late Morning (9–12 AM)',
    swaras: [0, 2, 4, 5, 7, 9, 10, 11],
    aroha: [0, 2, 4, 7, 9, 11, 12],
    avaroha: [12, 11, 9, 10, 9, 7, 5, 4, 2, 0],
    vadi: 9,
    samvadi: 4
  },
  {
    id: 'bhimpalasi',
    name: 'Bhimpalasi',
    thaat: 'Kafi',
    prahar: 'Afternoon (12–3 PM)',
    swaras: [0, 2, 3, 5, 7, 9, 10],
    aroha: [10 - 12, 0, 3, 5, 7, 10, 12],
    avaroha: [12, 10, 9, 7, 5, 3, 2, 0],
    vadi: 5,
    samvadi: 0
  },
  {
    id: 'kafi',
    name: 'Kafi',
    thaat: 'Kafi',
    prahar: 'Late Night',
    swaras: [0, 2, 3, 5, 7, 9, 10],
    aroha: [0, 2, 3, 5, 7, 9, 10, 12],
    avaroha: [12, 10, 9, 7, 5, 3, 2, 0],
    vadi: 7,
    samvadi: 2
  },
  {
    id: 'desh',
    name: 'Desh',
    thaat: 'Khamaj',
    prahar: 'Night (9–12 PM)',
    swaras: [0, 2, 4, 5, 7, 9, 10, 11],
    aroha: [0, 2, 5, 7, 11, 12],
    avaroha: [12, 10, 9, 7, 5, 4, 2, 0],
    vadi: 2,
    samvadi: 7
  },
  {
    id: 'khamaj',
    name: 'Khamaj',
    thaat: 'Khamaj',
    prahar: 'Night (9–12 PM)',
    swaras: [0, 2, 4, 5, 7, 9, 10, 11],
    aroha: [0, 4, 5, 7, 9, 11, 12],
    avaroha: [12, 10, 9, 7, 5, 4, 2, 0],
    vadi: 4,
    samvadi: 11
  },
  {
    id: 'todi',
    name: 'Miyan Ki Todi',
    thaat: 'Todi',
    prahar: 'Late Morning (9–12 AM)',
    swaras: [0, 1, 3, 6, 7, 8, 11],
    aroha: [0, 1, 3, 6, 8, 11, 12],
    avaroha: [12, 11, 8, 7, 6, 3, 1, 0],
    vadi: 8,
    samvadi: 3
  },
  {
    id: 'purvi',
    name: 'Purvi',
    thaat: 'Purvi',
    prahar: 'Dusk (4–7 PM)',
    swaras: [0, 1, 4, 5, 6, 7, 8, 11],
    aroha: [0, 1, 4, 6, 7, 8, 11, 12],
    avaroha: [12, 11, 8, 7, 6, 4, 5, 4, 1, 0],
    vadi: 4,
    samvadi: 11
  },
  {
    id: 'marwa',
    name: 'Marwa',
    thaat: 'Marwa',
    prahar: 'Sunset (5–7 PM)',
    swaras: [0, 1, 4, 6, 9, 11],
    aroha: [11 - 12, 1, 4, 6, 9, 11, 12],
    avaroha: [12, 11, 9, 6, 4, 1, 0],
    vadi: 1,
    samvadi: 9
  },
  {
    id: 'darbari',
    name: 'Darbari Kanada',
    thaat: 'Asavari',
    prahar: 'Midnight (12–3 AM)',
    swaras: [0, 2, 3, 5, 7, 8, 10],
    aroha: [0, 2, 3, 5, 7, 8, 10, 12],
    avaroha: [12, 8, 10, 7, 5, 3, 2, 0],
    vadi: 2,
    samvadi: 7
  },
  {
    id: 'bageshri',
    name: 'Bageshri',
    thaat: 'Kafi',
    prahar: 'Midnight (12–3 AM)',
    swaras: [0, 2, 3, 5, 7, 9, 10],
    aroha: [0, 3, 5, 9, 10, 12],
    avaroha: [12, 10, 9, 5, 3, 2, 0],
    vadi: 5,
    samvadi: 0
  },
  {
    id: 'bihag',
    name: 'Bihag',
    thaat: 'Bilawal',
    prahar: 'Night (9–12 PM)',
    swaras: [0, 2, 4, 5, 6, 7, 9, 11],
    aroha: [11 - 12, 0, 4, 5, 7, 11, 12],
    avaroha: [12, 11, 9, 7, 6, 4, 2, 0],
    vadi: 4,
    samvadi: 11
  },
  {
    id: 'hansadhwani',
    name: 'Hansadhwani',
    thaat: 'Bilawal (Carnatic/Hindustani)',
    prahar: 'Evening (6–9 PM)',
    swaras: [0, 2, 4, 7, 11],
    aroha: [0, 2, 4, 7, 11, 12],
    avaroha: [12, 11, 7, 4, 2, 0],
    vadi: 4,
    samvadi: 11
  },
  {
    id: 'shivaranjani',
    name: 'Shivaranjani',
    thaat: 'Kafi',
    prahar: 'Night',
    swaras: [0, 2, 3, 7, 9],
    aroha: [0, 2, 3, 7, 9, 12],
    avaroha: [12, 9, 7, 3, 2, 0],
    vadi: 7,
    samvadi: 0
  }
];

function makeBeats(
  bols: BolType[],
  vibhagPattern: number[],
  firstIsKhali = false
): TaalDef['beats'] {
  const beats: TaalDef['beats'] = [];
  let idx = 0;
  let taliCount = 1;
  vibhagPattern.forEach((len, vIdx) => {
    for (let i = 0; i < len; i++) {
      const bol = bols[idx] ?? 'Na';
      let marker: 'sam' | 'tali' | 'khali' | undefined;
      let taliNumber: number | undefined;
      if (i === 0) {
        if (vIdx === 0) {
          marker = firstIsKhali ? 'khali' : 'sam';
          if (!firstIsKhali) taliNumber = 1;
        } else if (vIdx === Math.floor(vibhagPattern.length / 2) && !firstIsKhali) {
          marker = 'khali';
        } else {
          marker = 'tali';
          taliCount += 1;
          taliNumber = taliCount;
        }
      }
      beats.push({
        matra: idx + 1,
        bol,
        marker,
        vibhagStart: i === 0,
        taliNumber
      });
      idx++;
    }
  });
  return beats;
}

export const TAALS: TaalDef[] = [
  {
    id: 'teental',
    name: 'Teental',
    matras: 16,
    vibhagPattern: [4, 4, 4, 4],
    defaultBpm: 120,
    beats: makeBeats(
      [
        'Dha', 'Dhin', 'Dhin', 'Dha',
        'Dha', 'Dhin', 'Dhin', 'Dha',
        'Dha', 'Tin', 'Tin', 'Ta',
        'Ta', 'Dhin', 'Dhin', 'Dha'
      ],
      [4, 4, 4, 4]
    )
  },
  {
    id: 'rupak',
    name: 'Rupak',
    matras: 7,
    vibhagPattern: [3, 2, 2],
    defaultBpm: 112,
    beats: makeBeats(['Tin', 'Tin', 'Na', 'Dhin', 'Na', 'Dhin', 'Na'], [3, 2, 2], true)
  },
  {
    id: 'jhaptaal',
    name: 'Jhaptaal',
    matras: 10,
    vibhagPattern: [2, 3, 2, 3],
    defaultBpm: 108,
    beats: makeBeats(
      ['Dhin', 'Na', 'Dhin', 'Dhin', 'Na', 'Tin', 'Na', 'Dhin', 'Dhin', 'Na'],
      [2, 3, 2, 3]
    )
  },
  {
    id: 'ektaal',
    name: 'Ektaal',
    matras: 12,
    vibhagPattern: [2, 2, 2, 2, 2, 2],
    defaultBpm: 88,
    beats: makeBeats(
      ['Dhin', 'Dhin', 'Dha', 'Ge', 'Tu', 'Na', 'Kat', 'Ta', 'Dha', 'Ge', 'Dhin', 'Na'].map((b) =>
        b === 'Tu' ? 'Tun' : (b as BolType)
      ),
      [2, 2, 2, 2, 2, 2]
    )
  },
  {
    id: 'keherwa',
    name: 'Keherwa',
    matras: 8,
    vibhagPattern: [4, 4],
    defaultBpm: 132,
    beats: makeBeats(['Dha', 'Ge', 'Na', 'Ti', 'Na', 'Ke', 'Dhin', 'Na'], [4, 4])
  },
  {
    id: 'dadra',
    name: 'Dadra',
    matras: 6,
    vibhagPattern: [3, 3],
    defaultBpm: 126,
    beats: makeBeats(['Dha', 'Dhin', 'Na', 'Dha', 'Tin', 'Na'], [3, 3])
  },
  {
    id: 'deepchandi',
    name: 'Deepchandi',
    matras: 14,
    vibhagPattern: [3, 4, 3, 4],
    defaultBpm: 96,
    beats: makeBeats(
      ['Dha', 'Dhin', 'Na', 'Dha', 'Dha', 'Dhin', 'Na', 'Ta', 'Tin', 'Na', 'Dha', 'Dha', 'Dhin', 'Na'],
      [3, 4, 3, 4]
    )
  },
  {
    id: 'adi',
    name: 'Adi Taal',
    matras: 8,
    vibhagPattern: [4, 2, 2],
    defaultBpm: 100,
    beats: makeBeats(['Dha', 'Ki', 'Ta', 'Na', 'Dhin', 'Na', 'Dhin', 'Na'], [4, 2, 2])
  },
  {
    id: 'bhajani',
    name: 'Bhajani',
    matras: 8,
    vibhagPattern: [4, 4],
    defaultBpm: 140,
    beats: makeBeats(['Dhin', 'Ta', 'Dhin', 'Dhin', 'Ta', 'Tin', 'Ta', 'Dhin'], [4, 4])
  },
  {
    id: 'chautaal',
    name: 'Chautaal',
    matras: 12,
    vibhagPattern: [2, 2, 2, 2, 2, 2],
    defaultBpm: 92,
    beats: makeBeats(
      ['Dha', 'Dha', 'Dhin', 'Ta', 'Ki', 'Ta', 'Dha', 'Dhin', 'Ta', 'Ti', 'Ta', 'Na'],
      [2, 2, 2, 2, 2, 2]
    )
  },
  {
    id: 'dhamar',
    name: 'Dhamar',
    matras: 14,
    vibhagPattern: [5, 2, 3, 4],
    defaultBpm: 90,
    beats: makeBeats(
      ['Kat', 'Dha', 'Ti', 'Ta', 'Dha', 'Dha', 'Na', 'Ti', 'Ta', 'Ta', 'Ki', 'Ta', 'Dhin', 'Na'],
      [5, 2, 3, 4]
    )
  },
  {
    id: 'tilwada',
    name: 'Tilwada',
    matras: 16,
    vibhagPattern: [4, 4, 4, 4],
    defaultBpm: 60,
    beats: makeBeats(
      [
        'Dha', 'Ti', 'Ra', 'Ki',
        'Dhin', 'Dhin', 'Dha', 'Dha',
        'Tin', 'Tin', 'Ta', 'Ta',
        'Dhin', 'Dhin', 'Dha', 'Dha'
      ],
      [4, 4, 4, 4]
    )
  }
];

export const DEFAULT_CHANNELS: Record<InstrumentId, InstrumentChannelState> = {
  tanpura1: {
    id: 'tanpura1',
    name: 'Tanpura 1',
    subtitle: 'Pa · Sa · Sa · Sa',
    enabled: true,
    muted: false,
    volume: 0.78,
    pan: -0.22
  },
  tanpura2: {
    id: 'tanpura2',
    name: 'Tanpura 2',
    subtitle: 'Ma · Sa · Sa · Sa',
    enabled: false,
    muted: false,
    volume: 0.62,
    pan: 0.22
  },
  tabla: {
    id: 'tabla',
    name: 'Tabla',
    subtitle: 'Dayan + Bayan',
    enabled: true,
    muted: false,
    volume: 0.85,
    pan: 0.0
  },
  harmonium: {
    id: 'harmonium',
    name: 'Harmonium',
    subtitle: 'Auto Lehra & Keys',
    enabled: false,
    muted: false,
    volume: 0.48,
    pan: -0.15
  },
  swarmandal: {
    id: 'swarmandal',
    name: 'Swarmandal',
    subtitle: 'Raga Harp Sweep',
    enabled: true,
    muted: false,
    volume: 0.52,
    pan: 0.18
  },
  manjeera: {
    id: 'manjeera',
    name: 'Manjeera',
    subtitle: 'Sam & Tali Bells',
    enabled: false,
    muted: false,
    volume: 0.36,
    pan: 0.28
  }
};

export const DEFAULT_TANPURA_1: TanpuraConfig = {
  timbre: 'male',
  tuning: 'pa-sa-sa-sa',
  stringGains: [0.85, 0.92, 0.9, 1.0, 0.8],
  cycleSeconds: 4.4,
  jawari: 0.68
};

export const DEFAULT_TANPURA_2: TanpuraConfig = {
  timbre: 'female',
  tuning: 'ma-sa-sa-sa',
  stringGains: [0.8, 0.9, 0.9, 0.95, 0.8],
  cycleSeconds: 4.8,
  jawari: 0.55
};

export const DEFAULT_FX: FxState = {
  eqLow: 1.5,
  eqMid: 0,
  eqHigh: 1,
  reverbRoom: 0.42,
  reverbDry: 0.88,
  reverbWet: 0.24,
  reverbWidth: 0.72,
  envAttack: 0.02,
  envDecay: 0.35,
  envSustain: 0.82,
  envRelease: 0.45
};

export const INITIAL_PRESETS: SessionPreset[] = [
  {
    id: 'preset-malkauns-rupak',
    name: 'Malkauns · Rupak',
    pitchIndex: 1, // C#
    octaveShift: 0,
    fineCents: 0,
    a4Freq: 440,
    ragaId: 'malkauns',
    taalId: 'rupak',
    bpm: 112,
    shrutiOffsets: {},
    channels: structuredClone(DEFAULT_CHANNELS),
    tanpura1: { ...DEFAULT_TANPURA_1, tuning: 'ma-sa-sa-sa' },
    tanpura2: { ...DEFAULT_TANPURA_2 },
    fx: { ...DEFAULT_FX },
    ramp: { enabled: false, increasePct: 5, everyCycles: 4, tillBpm: 180 },
    updatedAt: 1700000001000
  },
  {
    id: 'preset-yaman-teental',
    name: 'Yaman · Teental',
    pitchIndex: 2, // D
    octaveShift: 0,
    fineCents: 0,
    a4Freq: 440,
    ragaId: 'yaman',
    taalId: 'teental',
    bpm: 120,
    shrutiOffsets: {},
    channels: structuredClone(DEFAULT_CHANNELS),
    tanpura1: { ...DEFAULT_TANPURA_1, tuning: 'pa-sa-sa-sa' },
    tanpura2: { ...DEFAULT_TANPURA_2, tuning: 'ni-sa-sa-sa' },
    fx: { ...DEFAULT_FX },
    ramp: { enabled: false, increasePct: 5, everyCycles: 4, tillBpm: 200 },
    updatedAt: 1700000002000
  },
  {
    id: 'preset-bhairav-ektaal',
    name: 'Bhairav · Ektaal',
    pitchIndex: 0, // C
    octaveShift: 0,
    fineCents: 0,
    a4Freq: 440,
    ragaId: 'bhairav',
    taalId: 'ektaal',
    bpm: 76,
    shrutiOffsets: {},
    channels: {
      ...structuredClone(DEFAULT_CHANNELS),
      manjeera: { ...DEFAULT_CHANNELS.manjeera, enabled: true }
    },
    tanpura1: { ...DEFAULT_TANPURA_1 },
    tanpura2: { ...DEFAULT_TANPURA_2 },
    fx: { ...DEFAULT_FX },
    ramp: { enabled: false, increasePct: 5, everyCycles: 2, tillBpm: 140 },
    updatedAt: 1700000003000
  },
  {
    id: 'preset-bhimpalasi-jhaptaal',
    name: 'Bhimpalasi · Jhaptaal',
    pitchIndex: 10, // A#
    octaveShift: -1,
    fineCents: 0,
    a4Freq: 440,
    ragaId: 'bhimpalasi',
    taalId: 'jhaptaal',
    bpm: 108,
    shrutiOffsets: {},
    channels: structuredClone(DEFAULT_CHANNELS),
    tanpura1: { ...DEFAULT_TANPURA_1, tuning: 'ma-sa-sa-sa' },
    tanpura2: { ...DEFAULT_TANPURA_2 },
    fx: { ...DEFAULT_FX },
    ramp: { enabled: false, increasePct: 5, everyCycles: 4, tillBpm: 168 },
    updatedAt: 1700000004000
  }
];

/** Compute tonic Sa frequency in Hz (default octave 3: C3 = 130.81 Hz at A4=440) */
export function getSaFrequency(
  pitchIndex: number,
  octaveShift: -1 | 0 | 1,
  fineCents: number,
  a4Freq: number
): number {
  const midiC3 = 48 + pitchIndex + octaveShift * 12;
  const baseHz = a4Freq * Math.pow(2, (midiC3 - 69) / 12);
  return baseHz * Math.pow(2, fineCents / 1200);
}

/** Compute swara frequency relative to Sa using 22-shruti defaults + custom cents offset */
export function getSwaraFrequency(
  saHz: number,
  semitoneOffset: number,
  shrutiOffsets: Record<number, number>
): number {
  const octaves = Math.floor(semitoneOffset / 12);
  const idx = ((semitoneOffset % 12) + 12) % 12;
  const swara = SWARAS[idx];
  const totalCents = swara.justCents + (shrutiOffsets[idx] ?? 0) + octaves * 1200;
  return saHz * Math.pow(2, totalCents / 1200);
}

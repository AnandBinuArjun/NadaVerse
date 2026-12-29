export interface SwaraNotationCell {
  id: string;
  swara: string;
  octave: 'mandra' | 'madhya' | 'tara';
  aksharas: number;
  sahitya: string;
  jathi?: string;
  gamaka: 'none' | 'kampita' | 'jaru' | 'nokku' | 'spurita' | 'pratyahata' | 'andolita';
}

export interface SwaraNotationSection {
  id: string;
  name: string;
  raga?: string;
  notes: SwaraNotationCell[];
}

export const SWARA_RATIO_LOOKUP: Record<string, number> = {
  S: 1.0,
  R1: 16 / 15,
  R2: 9 / 8,
  R3: 6 / 5,
  G1: 9 / 8,
  G2: 6 / 5,
  G3: 5 / 4,
  M1: 4 / 3,
  M2: 45 / 32,
  P: 3 / 2,
  D1: 8 / 5,
  D2: 5 / 3,
  D3: 9 / 5,
  N1: 5 / 3,
  N2: 9 / 5,
  N3: 15 / 8,
};

export const MANODHARMA_PHRASE_TEMPLATES = [
  {
    id: 'maya-eduppu-ga',
    ragaName: 'Mayamalavagowla (Melakarta 15)',
    category: 'Kalpana Swara (Landing on G₃)',
    notes: [
      { swara: 'S', octave: 'madhya', aksharas: 1, sahitya: '', gamaka: 'none' },
      { swara: 'R1', octave: 'madhya', aksharas: 1, sahitya: '', gamaka: 'none' },
      { swara: 'G3', octave: 'madhya', aksharas: 1, sahitya: '', gamaka: 'kampita' },
      { swara: 'M1', octave: 'madhya', aksharas: 1, sahitya: '', gamaka: 'none' },
      { swara: 'P', octave: 'madhya', aksharas: 1, sahitya: '', gamaka: 'none' },
      { swara: 'M1', octave: 'madhya', aksharas: 1, sahitya: '', gamaka: 'none' },
      { swara: 'G3', octave: 'madhya', aksharas: 1, sahitya: '', gamaka: 'kampita' },
      { swara: 'R1', octave: 'madhya', aksharas: 1, sahitya: '', gamaka: 'none' },
    ] as Omit<SwaraNotationCell, 'id'>[],
  },
  {
    id: 'mohanam-alapana-arc',
    ragaName: 'Mohanam (Audava Janya)',
    category: 'Alapana Signature Prayoga',
    notes: [
      { swara: 'G3', octave: 'madhya', aksharas: 1, sahitya: 'A', gamaka: 'kampita' },
      { swara: 'P', octave: 'madhya', aksharas: 1, sahitya: 'ka', gamaka: 'jaru' },
      { swara: 'D2', octave: 'madhya', aksharas: 2, sahitya: 'ra', gamaka: 'kampita' },
      { swara: 'S', octave: 'tara', aksharas: 2, sahitya: 'm', gamaka: 'none' },
      { swara: 'D2', octave: 'madhya', aksharas: 1, sahitya: '', gamaka: 'jaru' },
      { swara: 'P', octave: 'madhya', aksharas: 1, sahitya: '', gamaka: 'none' },
    ] as Omit<SwaraNotationCell, 'id'>[],
  },
  {
    id: 'kalyani-kalpana-m2',
    ragaName: 'Mechakalyani (Melakarta 65)',
    category: 'Kalpana Swara (M₂ & N₃ Flourish)',
    notes: [
      { swara: 'G3', octave: 'madhya', aksharas: 1, sahitya: '', gamaka: 'kampita' },
      { swara: 'M2', octave: 'madhya', aksharas: 1, sahitya: '', gamaka: 'none' },
      { swara: 'P', octave: 'madhya', aksharas: 1, sahitya: '', gamaka: 'none' },
      { swara: 'D2', octave: 'madhya', aksharas: 1, sahitya: '', gamaka: 'none' },
      { swara: 'N3', octave: 'madhya', aksharas: 1, sahitya: '', gamaka: 'kampita' },
      { swara: 'D2', octave: 'madhya', aksharas: 1, sahitya: '', gamaka: 'none' },
      { swara: 'P', octave: 'madhya', aksharas: 1, sahitya: '', gamaka: 'jaru' },
      { swara: 'M2', octave: 'madhya', aksharas: 1, sahitya: '', gamaka: 'none' },
    ] as Omit<SwaraNotationCell, 'id'>[],
  },
];

import { VERIFIED_TALAS } from '../data/carnaticData';
export type Cell = SwaraNotationCell;
export type Part = SwaraNotationSection;
export type Score = {
  id: string;
  title: string;
  composer: string;
  tonic: string;
  bpm: number;
  collection: string;
  tala_slug: string;
  tala_aksharas: number;
  raga_slug: string;
  nadai: string;
  kalam: number;
  sections: Part[];
  cloud?: string;
  version_number?: number;
  editorial_status?: string;
  shared_group_id?: string | null;
};
export const templates: Record<string, string[]> = {
  Custom: ['Study'],
  'Sarali Varisai': ['Ascending', 'Descending'],
  'Janta Varisai': ['Janta'],
  'Dattu Varisai': ['Dattu'],
  Alankaram: ['Alankaram'],
  Geetham: ['Geetham'],
  Swarajathi: ['Pallavi', 'Anupallavi', 'Charanam'],
  Varnam: ['Pallavi', 'Anupallavi', 'Muktayi Swaram', 'Charanam', 'Chittaswaram'],
  Kriti: ['Pallavi', 'Anupallavi', 'Charanam'],
  Keerthanam: ['Pallavi', 'Charanam'],
  Thillana: ['Pallavi', 'Anupallavi', 'Charanam'],
  Ragamalika: ['Part 1', 'Part 2'],
  'Kalpana Swaram': ['Round 1'],
  Korvai: ['Purvangam', 'Uttarangam'],
};
export const uid = () => crypto.randomUUID();
export function blank(tonic: string, kind = 'Custom'): Score {
  return {
    id: uid(),
    title: 'Untitled ' + kind,
    composer: '',
    tonic,
    bpm: 80,
    collection: '',
    raga_slug: 'mayamalavagowla',
    tala_slug: 'adi-tala',
    tala_aksharas: 8,
    nadai: 'chatusra',
    kalam: 1,
    sections: templates[kind].map((name) => ({ id: uid(), name, raga: '', notes: [] })),
  };
}
export const tokens = [...Object.keys(SWARA_RATIO_LOOKUP), ',', '-'];
export const ornaments = ['none', 'kampita', 'jaru', 'nokku', 'spurita', 'pratyahata', 'andolita'];
export const scripts: Record<string, string[]> = {
  Latin: 'S R G M P D N'.split(' '),
  മലയാളം: 'സ രി ഗ മ പ ധ നി'.split(' '),
  தமிழ்: 'ஸ ரி க ம ப த நி'.split(' '),
  తెలుగు: 'స రి గ మ ప ధ ని'.split(' '),
  ಕನ್ನಡ: 'ಸ ರಿ ಗ ಮ ಪ ಧ ನಿ'.split(' '),
  देवनागरी: 'स रि ग म प ध नि'.split(' '),
};
export function label(n: Cell, script: string) {
  return n.swara
    .replace(
      /[SRGMPDN]/,
      (x) =>
        scripts[script]['SRGMPDN'.indexOf(x)] +
        (n.octave === 'tara' ? '̇' : n.octave === 'mandra' ? '̣' : ''),
    )
    .replace(/[123]/, (x) => '₀₁₂₃'[+x]);
}
export function parseNotes(value: string, defaults: Omit<Cell, 'swara' | 'id'>): Cell[] {
  if (!value.trim()) return [];
  return value
    .trim()
    .split(/[\s|]+/)
    .filter(Boolean)
    .map((word) => {
      const match = /^([SRGMPDN][123]?|,|-)(['.]?)(?::(\d*\.?\d+))?$/i.exec(word);
      const swara = match?.[1].toUpperCase() || '';
      const aksharas = Number(match?.[3] ?? defaults.aksharas);
      if (!tokens.includes(swara) || aksharas < 0.25 || aksharas > 16 || !Number.isInteger(aksharas * 4))
        throw Error('Check token: ' + word);
      return {
        ...defaults,
        swara,
        aksharas,
        id: uid(),
        octave: match?.[2] === "'" ? 'tara' : match?.[2] === '.' ? 'mandra' : defaults.octave,
      };
    });
}
// Partition a held cell at each cycle boundary without adding a second attack.
export function layout(notes: Cell[], cycle: number) {
  let elapsed = 0;
  return notes.flatMap((note, index) => {
    let left = note.aksharas;
    const segments = [];
    while (left > 0) {
      const length = Math.min(left, cycle - (elapsed % cycle));
      segments.push({
        note,
        index,
        start: elapsed,
        length,
        held: left < note.aksharas,
        boundary: (elapsed + length) % cycle === 0,
      });
      elapsed += length;
      left -= length;
    }
    return segments;
  });
}
export function decode(data: unknown): Score {
  const raw = data as Record<string, unknown>;
  if (
    raw?.schema &&
    !['nadaverse-swara-notation-v1', 'nadaverse-swara-notation-v2'].includes(String(raw.schema))
  )
    throw Error('Unsupported score format');
  const str = (v: unknown, max: number, def = '') => {
    if (v == null) return def;
    if (typeof v !== 'string' || v.length > max) throw Error('Invalid score text');
    return v;
  };
  if (!raw || !Array.isArray(raw.sections) || !raw.sections.length || raw.sections.length > 12)
    throw Error('Expected 1–12 sections');
  const doc = blank(str(raw.tonic, 10, 'C'));
  const old = Number(raw.talaAksharas);
  const tala =
    VERIFIED_TALAS.find((t) => t.slug === raw.tala_slug) ??
    VERIFIED_TALAS.find((t) => (old === 14 ? t.slug === 'khanda-ata' : t.totalAksharas === old)) ??
    VERIFIED_TALAS[0];
  if (raw.tala_slug && raw.tala_slug !== tala.slug)
    throw Error('Unknown tala. Check the imported document.');
  if (raw.nadai && !['tisra', 'chatusra', 'khanda', 'misra', 'sankirna'].includes(String(raw.nadai)))
    throw Error('Unknown nadai');
  const bpm = Number(raw.bpm ?? 80),
    kalam = Number(raw.kalam ?? 1);
  if (!Number.isInteger(bpm) || bpm < 30 || bpm > 300 || ![1, 2, 3].includes(kalam))
    throw Error('Invalid tempo');
  const ids = new Set<string>();
  function key(v: unknown) {
    const id = str(v, 64);
    if (!id || ids.has(id)) return uid();
    ids.add(id);
    return id;
  }
  const sections: Part[] = raw.sections.map((s) => {
    if (!Array.isArray(s.notes) || s.notes.length > 256) throw Error('Invalid section');
    return {
      id: key(s.id),
      name: str(s.name, 80),
      raga: str(s.raga, 100),
      notes: s.notes.map((n: Cell) => {
        if (
          !tokens.includes(n.swara) ||
          !['mandra', 'madhya', 'tara'].includes(n.octave) ||
          !ornaments.includes(n.gamaka ?? 'none') ||
          typeof n.aksharas !== 'number' ||
          n.aksharas < 0.25 ||
          n.aksharas > 16 ||
          !Number.isInteger(n.aksharas * 4)
        )
          throw Error('Invalid note or duration');
        return {
          id: key(n.id),
          swara: n.swara,
          octave: n.octave,
          gamaka: n.gamaka ?? 'none',
          aksharas: n.aksharas,
          sahitya: str(n.sahitya, 60),
          jathi: str(n.jathi, 60),
        };
      }),
    };
  });
  return {
    ...doc,
    bpm,
    kalam,
    title: str(raw.title, 200, doc.title),
    collection: str(raw.collection, 100),
    composer: str(raw.composer, 120),
    tala_slug: tala.slug,
    tala_aksharas: tala.totalAksharas,
    raga_slug: str(raw.raga_slug ?? raw.ragaSlug, 100, doc.raga_slug),
    nadai: str(raw.nadai, 30, 'chatusra'),
    sections,
  };
}
export function portable(d: Score) {
  const value = { ...d };
  delete value.cloud;
  delete value.version_number;
  delete value.shared_group_id;
  delete value.editorial_status;
  return { ...value, schema: 'nadaverse-swara-notation-v2' };
}

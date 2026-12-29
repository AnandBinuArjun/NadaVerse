export interface SwaraNotationCell {
  id: string;
  swara: string;
  octave: 'athimandra' | 'mandra' | 'madhya' | 'tara' | 'athitara';
  aksharas: number;
  sahitya: string;
  jathi?: string;
  gamaka: 'none' | 'kampita' | 'jaru' | 'nokku' | 'spurita' | 'pratyahata' | 'andolita';
}

export interface SwaraNotationSection {
  id: string;
  name: string;
  eduppu?: number;
  continuation?: boolean;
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

import { families, ticks, TICKS, onGrid } from './rhythm';
import { MELAKARTA_72_LIST } from '../data/melakarta72Data';
import { VERIFIED_RAGAS, VERIFIED_TALAS } from '../data/carnaticData';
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
      (x) => scripts[script]['SRGMPDN'.indexOf(x)] + ['̣̣', '̣', '', '̇', '̇̇'][octaves.indexOf(n.octave)],
    )
    .replace(/[123]/, (x) => '₀₁₂₃'[+x]);
}
export const talas = [
  ...VERIFIED_TALAS,
  ...families.filter((f) => !VERIFIED_TALAS.some((t) => t.slug === f.slug)),
];
export const ragas = [
  ...VERIFIED_RAGAS,
  ...MELAKARTA_72_LIST.filter((m) => !VERIFIED_RAGAS.some((r) => r.slug === m.slug)).map((m) => ({
    ...m,
    canonicalName: m.name,
  })),
];
const normalize = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[\p{M}\s-]/gu, '')
    .toLowerCase();
export const findRaga = (slug: string) =>
  ragas.find(
    (r) => normalize(r.slug) === normalize(slug) || normalize(r.canonicalName) === normalize(slug),
  );
export function scaleOf(slug: string) {
  const r = findRaga(slug);
  return [
    ...new Set(
      ((r?.arohanam ?? '') + ' ' + (r?.avarohanam ?? ''))
        .normalize('NFKD')
        .replace(/\p{M}/gu, '')
        .match(/[SRGMPDN][123]?/g) ?? [],
    ),
  ];
}
export const octaves: Cell['octave'][] = ['athimandra', 'mandra', 'madhya', 'tara', 'athitara'];
export function parseNotes(
  value: string,
  defaults: Omit<Cell, 'swara' | 'id'>,
  raga = 'mayamalavagowla',
  caps = false,
): Cell[] {
  const scale = scaleOf(raga);
  const input = value.normalize('NFKC').replaceAll('’', "'");
  const token = /([SRGMPDN][123]?|[,;-])(''|\.\.|'|\.)?(?::(\d+\/\d+|\d*\.?\d+))?/iy;
  const result: Cell[] = [];
  for (let i = 0; i < input.length;) {
    if (/[\s|]/.test(input[i])) {
      i++;
      continue;
    }
    token.lastIndex = i;
    const match = token.exec(input);
    if (!match) throw Error('Invalid notation at character ' + (i + 1));
    const [, raw, mark, time] = match;
    let swara = raw === ';' ? ',' : raw.toUpperCase();
    if (!tokens.includes(swara)) {
      const matches = scale.filter((x) => x.startsWith(swara));
      if (matches.length !== 1 || !tokens.includes(matches[0]))
        throw Error('Specify a numbered variant for ' + raw + ' at character ' + (i + 1));
      swara = matches[0];
    }
    const [num, den = 1] = time?.split('/').map(Number) ?? [defaults.aksharas * (raw === ';' ? 2 : 1)];
    const aksharas = num / den;
    if (!onGrid(aksharas) || aksharas < 1 / 36 || aksharas > 16)
      throw Error('Invalid duration at character ' + (i + 1));
    const octave = mark
      ? octaves[2 + (mark.startsWith("'") ? 1 : -1) * mark.length]
      : caps && /[A-Z]/.test(raw)
        ? 'tara'
        : defaults.octave;
    result.push({ ...defaults, id: uid(), swara, octave, aksharas });
    if (result.length > 256) throw Error('Limit of 256 cells per section');
    i = token.lastIndex;
  }
  return result;
}
export function sectionTimes(d: Score) {
  const cycle = d.tala_aksharas * TICKS;
  let end = 0;
  return d.sections.map((part, i) => {
    const start = part.continuation ? end : ticks(part.eduppu ?? 0);
    const duration = part.notes.reduce((a, n) => a + ticks(n.aksharas), 0);
    end = (start + duration) % cycle;
    return {
      start: start / TICKS,
      duration: duration / TICKS,
      remainder: end / TICKS,
      continues: !!d.sections[i + 1]?.continuation,
    };
  });
}
// Partition a held cell at each cycle boundary without adding a second attack.
export function layout(notes: Cell[], cycle: number, offset = 0) {
  if (!Number.isInteger(cycle) || cycle < 1) throw Error('Invalid cycle');
  cycle *= TICKS;
  let elapsed = ticks(offset);
  return notes.flatMap((note, index) => {
    let left = ticks(note.aksharas);
    const segments = [];
    while (left > 0) {
      const length = Math.min(left, cycle - (elapsed % cycle));
      segments.push({
        note,
        index,
        start: elapsed / TICKS,
        length: length / TICKS,
        held: left < ticks(note.aksharas),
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
    talas.find((t) => t.slug === raw.tala_slug) ??
    talas.find((t) => (old === 14 ? t.slug === 'khanda-ata' : t.totalAksharas === old)) ??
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
  const sections: Part[] = raw.sections.map((s, i) => {
    if (
      (s.continuation !== undefined && typeof s.continuation !== 'boolean') ||
      (s.continuation && (!i || s.eduppu)) ||
      (s.eduppu !== undefined && (!onGrid(s.eduppu) || s.eduppu < 0 || s.eduppu >= tala.totalAksharas))
    )
      throw Error('Invalid section start');
    if (!Array.isArray(s.notes) || s.notes.length > 256) throw Error('Invalid section');
    return {
      id: key(s.id),
      ...(s.eduppu !== undefined ? { eduppu: s.eduppu } : {}),
      ...(s.continuation !== undefined ? { continuation: s.continuation } : {}),
      name: str(s.name, 80),
      raga: str(s.raga, 100),
      notes: s.notes.map((n: Cell) => {
        if (
          !tokens.includes(n.swara) ||
          !octaves.includes(n.octave) ||
          !ornaments.includes(n.gamaka ?? 'none') ||
          typeof n.aksharas !== 'number' ||
          n.aksharas < 1 / 36 ||
          n.aksharas > 16 ||
          !onGrid(n.aksharas)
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
export function cycleRows(d: Score, index: number) {
  const part = d.sections[index];
  const offset = sectionTimes(d)[index].start;
  const rows: ReturnType<typeof layout>[] = [];
  for (const seg of layout(part.notes, d.tala_aksharas, offset)) {
    if (!rows.length || rows.at(-1)?.at(-1)?.boundary) rows.push([]);
    rows.at(-1)!.push(seg);
  }
  return rows;
}
export function alignText(notes: Cell[], field: 'sahitya' | 'jathi', text: string, start: number) {
  const words = text.trim().split(/\s+/);
  if (!text.trim() || start + words.length > notes.length || words.some((w) => w.length > 60))
    throw Error('Use one syllable per available cell, up to 60 characters each.');
  return notes.map((n, i) => {
    const word = words[i - start];
    return word ? { ...n, [field]: word === '_' ? '' : word } : n;
  });
}

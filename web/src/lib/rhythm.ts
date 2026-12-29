export type JatiType = 'tisra' | 'chatusra' | 'khanda' | 'misra' | 'sankirna';

export interface SaptaTalaFamily {
  id: string;
  nameEn: string;
  nameMl: string;
  angaPattern: ('L' | 'D' | 'A')[]; // Laghu (I), Dhrutam (O), Anudhrutam (U)
  symbolString: string;
}

export const SAPTA_TALA_FAMILIES: SaptaTalaFamily[] = [
  {
    id: 'dhruva',
    nameEn: 'Dhruva Tala',
    nameMl: 'ധ്രുവ താളം',
    angaPattern: ['L', 'D', 'L', 'L'],
    symbolString: 'I O I I',
  },
  {
    id: 'matya',
    nameEn: 'Matya Tala',
    nameMl: 'മഠ്യ താളം',
    angaPattern: ['L', 'D', 'L'],
    symbolString: 'I O I',
  },
  {
    id: 'rupaka',
    nameEn: 'Rupaka Tala',
    nameMl: 'രൂപക താളം',
    angaPattern: ['D', 'L'],
    symbolString: 'O I',
  },
  {
    id: 'jhampa',
    nameEn: 'Jhampa Tala',
    nameMl: 'ഝമ്പ താളം',
    angaPattern: ['L', 'A', 'D'],
    symbolString: 'I U O',
  },
  {
    id: 'triputa',
    nameEn: 'Triputa Tala (Adi in Chatusra)',
    nameMl: 'ത്രിപുട താളം',
    angaPattern: ['L', 'D', 'D'],
    symbolString: 'I O O',
  },
  {
    id: 'ata',
    nameEn: 'Ata Tala',
    nameMl: 'അട താളം',
    angaPattern: ['L', 'L', 'D', 'D'],
    symbolString: 'I I O O',
  },
  { id: 'eka', nameEn: 'Eka Tala', nameMl: 'ഏക താളം', angaPattern: ['L'], symbolString: 'I' },
];

export const JATI_COUNTS: Record<
  JatiType,
  { count: number; nameEn: string; nameMl: string; solkattu: string[] }
> = {
  tisra: { count: 3, nameEn: 'Tisra (3)', nameMl: 'തിസ്രം (3)', solkattu: ['Tha', 'Ki', 'Ta'] },
  chatusra: {
    count: 4,
    nameEn: 'Chatusra (4)',
    nameMl: 'ചതുസ്രം (4)',
    solkattu: ['Tha', 'Ka', 'Dhi', 'Mi'],
  },
  khanda: {
    count: 5,
    nameEn: 'Khanda (5)',
    nameMl: 'ഖണ്ഡം (5)',
    solkattu: ['Tha', 'Dhi', 'Gi', 'Na', 'Thom'],
  },
  misra: {
    count: 7,
    nameEn: 'Misra (7)',
    nameMl: 'മിശ്രം (7)',
    solkattu: ['Tha', 'Ki', 'Ta', 'Tha', 'Ka', 'Dhi', 'Mi'],
  },
  sankirna: {
    count: 9,
    nameEn: 'Sankirna (9)',
    nameMl: 'സങ്കീർണ്ണം (9)',
    solkattu: ['Tha', 'Ka', 'Dhi', 'Mi', 'Tha', 'Dhi', 'Gi', 'Na', 'Thom'],
  },
};

export const TICKS = 10080;
export const ticks = (beats: number) => Math.round(beats * TICKS);
export function onGrid(beats: number) {
  return Number.isFinite(beats) && Math.abs(ticks(beats) - beats * TICKS) < 1e-7;
}
export function formatBeat(beats: number) {
  const total = ticks(beats),
    rest = total % TICKS;
  if (!rest) return String(total / TICKS);
  function gcd(a: number, b: number): number {
    return b ? gcd(b, a % b) : a;
  }
  const g = gcd(rest, TICKS);
  return (total >= TICKS ? Math.floor(total / TICKS) + ' ' : '') + rest / g + '/' + TICKS / g;
}
export const families = SAPTA_TALA_FAMILIES.flatMap((f) =>
  Object.entries(JATI_COUNTS).map(([jati, { count }]) => {
    const groups = f.angaPattern.map((a) => (a === 'L' ? count : a === 'D' ? 2 : 1));
    return { slug: jati + '-' + f.id, groups, totalAksharas: groups.reduce((a, b) => a + b, 0) };
  }),
);
const aliases: Record<string, string> = {
  'adi-tala': 'chatusra-triputa',
  'rupaka-tala': 'chatusra-rupaka',
  'deshadi-tala': 'chatusra-triputa',
  'madhyadi-tala': 'chatusra-triputa',
};
export function groupsFor(slug: string) {
  if (slug === 'misra-chapu') return [3, 2, 2];
  if (slug === 'khanda-chapu') return [2, 3];
  return (
    families.find((t) => t.slug === (aliases[slug] ?? slug.replace('sankeerna', 'sankirna')))?.groups ??
    []
  );
}
export function accent(slug: string, beat: number) {
  let offset = 0;
  for (const count of groupsFor(slug)) {
    if (beat === offset) return beat === 0 ? 2 : 1;
    offset += count;
  }
  return 0;
}

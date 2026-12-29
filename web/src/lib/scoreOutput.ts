import { label, layout, SWARA_RATIO_LOOKUP, type Cell, type Score } from './score';
import { TONIC_OPTIONS } from './audioEngine';

export const secondsPerBeat = (d: Score) => 60 / d.bpm / 2 ** (d.kalam - 1);
export const base = (d: Score) => TONIC_OPTIONS.find((t) => t.name === d.tonic)?.frequency ?? 261.63;
export const ratio = (c: Cell) =>
  (SWARA_RATIO_LOOKUP[c.swara] || 0) * { mandra: 0.5, madhya: 1, tara: 2 }[c.octave];
export function timeline(notes: Cell[]) {
  let start = 0;
  return notes.map((n, i) => {
    let duration = n.aksharas;
    if (ratio(n)) for (let j = i + 1; notes[j]?.swara === ','; j++) duration += notes[j].aksharas;
    const event = { n, start, duration };
    start += n.aksharas;
    return event;
  });
}
export function save(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.download = name.replace(/[\\/:*?"<>|]/g, '_');
  a.href = URL.createObjectURL(blob);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

export function sheets(d: Score, script: string, header: string, footer: string, cycles: number) {
  const pages: string[] = [];
  const esc = (v: string) => v.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const text = (x: number, y: number, v: string, size = 18) =>
    '<text x="' + x + '" y="' + y + '" font-size="' + size + '">' + esc(v) + '</text>';
  const lines: string[] = [];
  for (const sec of d.sections) {
    const segments = layout(sec.notes, d.tala_aksharas);
    let row = '',
      count = 0;
    function flush() {
      if (row) lines.push(text(50, 20, sec.name + '  ·  ' + (sec.raga || d.raga_slug), 16) + row);
      row = '';
      count = 0;
    }
    for (const seg of segments) {
      if (count === 10) flush();
      const x = 50 + 110 * count++,
        n = seg.note;
      const end = seg.boundary ? ' ‖' : '';
      row +=
        text(x, 55, (seg.held ? '—' : label(n, script)) + end, 24) +
        text(x, 80, String(seg.length) + (n.gamaka === 'none' ? '' : ' ' + n.gamaka), 13);
      if (!seg.held) row += text(x, 106, n.sahitya, 15) + text(x, 131, n.jathi || '', 15);
      if (seg.boundary && (seg.start + seg.length) % (d.tala_aksharas * cycles) === 0) flush();
    }
    flush();
  }
  for (let i = 0; i < lines.length; i += 9) {
    pages.push(
      '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1697" viewBox="0 0 1200 1697"><rect width="100%" height="100%" fill="white"/><g font-family="sans-serif" fill="#201c16">' +
        text(50, 55, header) +
        text(50, 115, d.title, 36) +
        text(
          50,
          160,
          [d.composer, d.tala_slug, d.nadai, d.tonic, d.bpm + ' BPM', 'Kalam ' + d.kalam].join(' · '),
        ) +
        lines
          .slice(i, i + 9)
          .map((line, j) => '<g transform="translate(0 ' + (200 + j * 157) + ')">' + line + '</g>')
          .join('') +
        text(50, 1650, footer) +
        text(1100, 1650, String(pages.length + 1)) +
        '</g></svg>',
    );
  }
  return pages;
}
export async function imageFile(svg: string, png: boolean) {
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  if (!png) return blob;
  const img = new Image();
  img.src = URL.createObjectURL(blob);
  try {
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = 2400;
    canvas.height = 3394;
    canvas.getContext('2d')!.drawImage(img, 0, 0, 2400, 3394);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(Error('PNG unavailable')))),
    );
  } finally {
    URL.revokeObjectURL(img.src);
  }
}

// Portable practice references use straight tones and retain rests and holds.
export function reference(d: Score, format: 'mid' | 'wav') {
  const events = d.sections.flatMap((s) => timeline(s.notes).map((e) => ({ ...e, part: s.id })));
  const beat = secondsPerBeat(d);
  const total = events.reduce((t, e) => t + e.n.aksharas, 0);
  if (!total) throw Error('Add notes first');
  if (format === 'mid') {
    const tempo = Math.round(beat * 1e6);
    const track = [0, 255, 81, 3, tempo >> 16, (tempo >> 8) & 255, tempo & 255];
    const delta = (ticks: number) => {
      const bytes = [ticks & 127];
      while ((ticks >>= 7) > 0) bytes.unshift(128 | (ticks & 127));
      track.push(...bytes);
    };
    let pending = 0;
    for (const { n, duration } of events) {
      if (ratio(n)) {
        const pitch = Math.round(69 + 12 * Math.log2((base(d) * ratio(n)) / 440));
        delta(pending);
        track.push(144, pitch, 88);
        delta(480 * duration);
        track.push(128, pitch, 0);
        pending = -480 * duration;
      }
      pending += 480 * n.aksharas;
    }
    delta(pending);
    track.push(255, 47, 0);
    const len = track.length;
    return new Blob(
      [
        new Uint8Array([
          77,
          84,
          104,
          100,
          0,
          0,
          0,
          6,
          0,
          0,
          0,
          1,
          1,
          224,
          77,
          84,
          114,
          107,
          len >>> 24,
          len >>> 16,
          len >>> 8,
          len,
          ...track,
        ]),
      ],
      { type: 'audio/midi' },
    );
  }
  if (total * beat > 600) throw Error('WAV is limited to ten minutes per export');
  const rate = 22050,
    samples = Math.ceil(total * beat * rate),
    buffer = new ArrayBuffer(44 + samples * 2),
    view = new DataView(buffer);
  const put = (offset: number, n: number) => view.setUint32(offset, n, true);
  const short = (offset: number, n: number) => view.setInt16(offset, n, true);
  const ascii = (offset: number, s: string) =>
    [...s].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  ascii(0, 'RIFF');
  put(4, 36 + 2 * samples);
  ascii(8, 'WAVEfmt ');
  put(16, 16);
  short(20, 1);
  short(22, 1);
  put(24, rate);
  put(28, rate * 2);
  short(32, 2);
  short(34, 16);
  ascii(36, 'data');
  put(40, samples * 2);
  let cursor = 0;
  for (const { n, duration } of events) {
    const hz = base(d) * ratio(n),
      length = Math.round(rate * duration * beat);
    if (hz)
      for (let i = 0; i < length && Math.round(cursor) + i < samples; i++) {
        short(
          44 + 2 * (Math.round(cursor) + i),
          16000 * Math.min(1, i / 100, (length - i) / 150) * Math.sin((2 * Math.PI * i * hz) / rate),
        );
      }
    cursor += rate * n.aksharas * beat;
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

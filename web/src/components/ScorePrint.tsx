import Image from 'next/image';
import { useState } from 'react';
import type { Score } from '../lib/score';
import { imageFile, reference, save, sheets } from '../lib/scoreOutput';

export function ScorePrint({ doc, script }: { doc: Score; script: string }) {
  const [header, H] = useState('NadaVerse  /  NadaScript'),
    [footer, F] = useState(''),
    [cycles, C] = useState(1),
    [page, P] = useState(1);
  const pages = sheets(doc, script, header, footer, cycles);
  const current = Math.min(page, pages.length);
  async function download(fmt: 'svg' | 'png' | 'mid' | 'wav') {
    try {
      const audio = fmt === 'mid' || fmt === 'wav';
      const file = audio ? reference(doc, fmt) : await imageFile(pages[current - 1], fmt === 'png');
      save(file, doc.title + (audio ? '' : '-' + current) + '.' + fmt);
    } catch (e) {
      alert(String(e));
    }
  }
  return (
    <section className="ns-panel">
      <div className="ns-row">
        <label>
          Header
          <input value={header} maxLength={90} onChange={(e) => H(e.target.value)} />
        </label>
        <label>
          Footer
          <input value={footer} maxLength={90} onChange={(e) => F(e.target.value)} />
        </label>
        <label>
          Cycles per line, up to
          <select value={cycles} onChange={(e) => C(+e.target.value)}>
            {[1, 2, 3, 4].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <button disabled={!pages.length} onClick={() => window.print()}>
          Print / PDF
        </button>
        {(['svg', 'png', 'mid', 'wav'] as const).map((f) => (
          <button key={f} disabled={!pages.length} onClick={() => download(f)}>
            ↓ {f.toUpperCase()}
          </button>
        ))}
      </div>
      <p>
        PNG and SVG export the selected page. MIDI and WAV use straight pitches. Print includes all
        pages.
      </p>
      {!!pages.length && (
        <>
          <div className="ns-row">
            <button disabled={current <= 1} onClick={() => P(current - 1)}>
              Previous
            </button>
            {current} / {pages.length}
            <button disabled={current >= pages.length} onClick={() => P(current + 1)}>
              Next
            </button>
          </div>
          <div className="ns-paper">
            {pages.map((p, i) => (
              <Image
                width={1200}
                height={1697}
                unoptimized
                loading="eager"
                key={i}
                hidden={i + 1 !== current}
                alt={'Page ' + (i + 1)}
                src={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(p)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

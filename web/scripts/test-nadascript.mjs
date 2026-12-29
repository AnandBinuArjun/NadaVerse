import assert from 'node:assert/strict';
import { blank, decode, layout, parseNotes, portable, scripts, label } from '../src/lib/score.ts';
import { reference, sheets, timeline } from '../src/lib/scoreOutput.ts';

const settings = { aksharas: 1, octave: 'madhya', gamaka: 'none', sahitya: '', jathi: '' };
const notes = parseNotes("S:2 P.:2 S':2 ,:2", settings);
assert.equal(layout(notes, 8).filter((s) => s.boundary).length, 1);
assert.deepEqual(
  layout(notes, 7).map((s) => s.length),
  [2, 2, 2, 1, 1],
);
assert.equal(timeline(notes)[2].duration, 4);
assert.equal(parseNotes('S:0.25', settings)[0].aksharas, 0.25);
assert.throws(() => parseNotes('Q9', settings));
assert.throws(() => parseNotes('S:0', settings));
const doc = blank('D', 'Kriti');
doc.sections[0].notes = notes;
doc.cloud = 'private';
doc.shared_group_id = 'also-private';
const exported = portable(doc);
assert.ok(!exported.cloud && !exported.shared_group_id);
assert.deepEqual(decode(exported).sections, doc.sections);
const legacy = decode({ talaAksharas: 7, ragaSlug: 'kalyani', sections: doc.sections });
assert.equal(legacy.tala_slug, 'misra-chapu');
assert.equal(legacy.raga_slug, 'kalyani');
assert.equal(new Set(Object.keys(scripts).map((s) => label(notes[0], s))).size, 6);
assert.throws(() => decode({ sections: [{ notes: [{ ...notes[0], aksharas: -1 }] }] }));
assert.ok(sheets(doc, 'Latin', '<tag>', '', 1)[0].includes('&lt;tag&gt;'));
for (const [format, magic] of [
  ['wav', 'RIFF'],
  ['mid', 'MThd'],
]) {
  const blob = reference(doc, format);
  assert.equal(await blob.slice(0, 4).text(), magic);
}
console.log('NadaScript timing, migration, script, export and validation tests passed');

import { sectionTimes, cycleRows, alignText, talas } from '../src/lib/score.ts';
import { families, groupsFor, formatBeat } from '../src/lib/rhythm.ts';
import { performanceNotes, ratio } from '../src/lib/scoreOutput.ts';
assert.equal(families.length, 35);
for (const t of talas)
  assert.equal(
    groupsFor(t.slug).reduce((a, b) => a + b, 0),
    t.totalAksharas,
    t.slug,
  );
assert.deepEqual(
  parseNotes('srgm', settings).map((n) => n.swara),
  ['S', 'R1', 'G3', 'M1'],
);
assert.equal(parseNotes('r', settings, 'Mohanam')[0].swara, 'R2');
assert.throws(() => parseNotes('m', settings, 'Mohanam'));
assert.throws(() => parseNotes('d', settings, 'bhairavi'));
assert.equal(parseNotes('D1', settings, 'bhairavi')[0].swara, 'D1');
assert.equal(parseNotes('S', settings, '', true)[0].octave, 'tara');
assert.deepEqual(parseNotes("s..s''", settings).map(ratio), [0.25, 4]);
assert.throws(() => parseNotes('s:1/11', settings));
assert.throws(() => parseNotes('s:1/0', settings));
for (const div of [3, 4, 5, 7, 9]) {
  for (const speed of [1, 2, 4]) {
    const n = div * speed;
    const cells = parseNotes(('s:1/' + n + ' ').repeat(n), settings);
    assert.equal(layout(cells, 1).filter((x) => x.boundary).length, 1);
    assert.equal(formatBeat(cells[0].aksharas), '1/' + n);
    assert.equal(timeline([...cells, ...notes])[n].start, 1);
  }
}
const study = blank('C');
study.sections[0].notes = parseNotes('s:0.5 '.repeat(16), settings);
assert.equal(cycleRows(study, 0).length, 1);
assert.equal(sheets(study, 'Latin', '', '', 1)[0].match(/translate\(/g).length, 1);
assert.equal(alignText(notes, 'sahitya', 'താ _', 1)[1].sahitya, 'താ');
assert.throws(() => alignText(notes, 'jathi', 'ta ki', 3));
study.sections[0].notes = parseNotes('s:3', settings);
study.sections.push({ ...study.sections[0], id: 'second', notes: parseNotes('p:5', settings) });
assert.deepEqual(
  sectionTimes(study).map((t) => t.remainder),
  [3, 5],
);
study.sections[1].continuation = true;
assert.equal(sectionTimes(study)[1].remainder, 0);
study.sections[0].eduppu = 1 / 3;
assert.equal(timeline(performanceNotes(study))[1].start, 1 / 3);
assert.deepEqual(decode(portable(study)).sections, study.sections);
const midi = new DataView(await reference(study, 'mid').arrayBuffer());
assert.equal(midi.getUint16(12), 10080);
study.sections[0].continuation = true;
assert.throws(() => decode(study));
console.log('Raga, subdivision, eduppu, continuation and engraving tests passed');

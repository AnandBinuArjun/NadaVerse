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

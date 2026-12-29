'use client';
import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useLanguage } from '../context/LanguageContext';
import { TONIC_OPTIONS, type TonicNote } from '../lib/audioEngine';
import { accent, formatBeat, groupsFor, JATI_COUNTS, type JatiType } from '../lib/rhythm';
import {
  blank,
  decode,
  label,
  cycleRows,
  sectionTimes,
  octaves,
  talas,
  ragas,
  findRaga,
  scaleOf,
  alignText,
  ornaments,
  parseNotes,
  scripts,
  tokens,
  uid,
  MANODHARMA_PHRASE_TEMPLATES as phrases,
  type Cell,
  type Score,
  type Part,
} from '../lib/score';
import { api, drafts, restore } from '../lib/scoreStore';
import { ScorePractice } from './ScorePractice';
import { ScoreLibrary } from './ScoreLibrary';
import { ScorePrint } from './ScorePrint';
import './nadascript.css';

export type { SwaraNotationCell, SwaraNotationSection } from '../lib/score';

const defaults: Omit<Cell, 'id' | 'swara'> = {
  octave: 'madhya',
  aksharas: 1,
  gamaka: 'none',
  sahitya: '',
  jathi: '',
};
export function SwaraNotationEditor({
  activeTonic,
  standalone = false,
}: {
  activeTonic?: TonicNote;
  standalone?: boolean;
}) {
  const { lang, toggleLang } = useLanguage(),
    ml = lang === 'ml';
  const tonic = activeTonic?.name || 'C';
  const [doc, set] = useState<Score>(),
    [local, setLocal] = useState<Score[]>([]),
    [preview, setPreview] = useState(false),
    [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState(''),
    [status, setStatus] = useState(''),
    [script, setScript] = useState('Latin'),
    [print, setPrint] = useState(false);
  const [index, setIndex] = useState(0),
    [selection, setSelection] = useState<number[]>([]),
    [clip, setClip] = useState<Cell[]>([]),
    [options, setOptions] = useState(defaults);
  const [caps, setCaps] = useState(false),
    [lyrics, setLyrics] = useState('');
  const [input, setInput] = useState(''),
    [highlight, setHighlight] = useState(''),
    [past, setPast] = useState<Score[]>([]),
    [future, setFuture] = useState<Score[]>([]);
  const initial = useRef(tonic);
  const [locked, lock] = useState(false),
    [groups, setGroups] = useState<{ id: string; name: string }[]>([]);
  const [multi, setMulti] = useState(false);
  const [warning, setWarning] = useState(false);
  const pending = useRef(0);
  useEffect(() => {
    let live = true;
    async function init() {
      let all: Score[] = [];
      try {
        all = await restore();
      } catch {
        if (live) setMessage('Cannot restore device storage. Keep a JSON copy.');
      }
      if (!live) return;
      setLocal(all);
      const id = standalone ? new URLSearchParams(location.search).get('score') : null;
      if (id) {
        try {
          const row = await api('/score-library/' + encodeURIComponent(id));
          if (live) {
            set(decode(row));
            setPreview(true);
            setMessage('Published by · ' + row.credit);
          }
          return;
        } catch {
          if (live) setMessage('This public score is unavailable.');
        }
      }
      if (live) set(all[0] ?? blank(initial.current));
    }
    init();
    return () => {
      live = false;
    };
  }, [standalone]);
  useEffect(() => {
    if (!dirty && !warning) return;
    function guard(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener('beforeunload', guard);
    return () => window.removeEventListener('beforeunload', guard);
  }, [dirty, warning]);
  useEffect(() => {
    if (highlight)
      document
        .querySelector('.ns-grid [data-playing=true]')
        ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [highlight]);
  if (!doc) return <p role="status">Opening NadaScript…</p>;
  const d = doc,
    sec = d.sections[index] || d.sections[0],
    notes = sec.notes;
  const current = notes[selection[0]],
    opt = current ?? options;
  const slug = sec.raga || d.raga_slug;
  const raga = findRaga(slug);
  const scale = scaleOf(slug);
  const rows = cycleRows(d, index);
  const { duration: total, start, remainder, continues } = sectionTimes(d)[index];
  const division = JATI_COUNTS[d.nadai as JatiType].count;
  const grid = [1, 2, 4].map((speed) => 1 / (division * speed));
  const durations = Array.from(
    new Set([...grid, opt.aksharas, ...Array.from({ length: 64 }, (_, i) => (i + 1) / 4)]),
  ).sort((a, b) => a - b);
  const offsets = Array.from(
    new Set([
      sec.eduppu ?? 0,
      ...Array.from({ length: d.tala_aksharas * division }, (_, i) => i / division),
      ...Array.from({ length: d.tala_aksharas * 4 }, (_, i) => i / 4),
    ]),
  ).sort((a, b) => a - b);
  const outside = [
    ...new Set(
      notes.map((n) => n.swara).filter((n) => !['S', ',', '-'].includes(n) && !scale.includes(n)),
    ),
  ];

  function persist(next: Score) {
    set(next);
    if (next.cloud) {
      setDirty(true);
      return;
    }
    const rev = ++pending.current;
    setWarning(true);
    setStatus('Saving…');
    drafts(next)
      .then((rows) => {
        if (pending.current === rev) {
          setLocal(rows);
          setStatus('Saved on device');
          setWarning(false);
        }
      })
      .catch(() => {
        setStatus('Device save failed · Export JSON');
        setWarning(true);
      });
  }
  function open(next: Score, readonly = false, force = false) {
    if (!force && (dirty || warning) && !confirm('Leave this score without saving the latest changes?'))
      return;
    setIndex(0);
    setSelection([]);
    setPast([]);
    setFuture([]);
    setMessage('');
    setPreview(readonly);
    setDirty(false);
    setPrint(false);
    setInput('');
    setLyrics('');
    setClip([]);
    setOptions(defaults);
    if (readonly || next.cloud) {
      set(next);
      setStatus('');
    } else persist(next);
    if (standalone && !readonly && location.search) history.replaceState(null, '', location.pathname);
  }
  function change(patch: Partial<Score>) {
    setPast([...past.slice(-49), d]);
    setFuture([]);
    persist({ ...d, ...patch });
    setMessage('');
  }
  function part(patch: Partial<Part>) {
    change({ sections: d.sections.map((s) => (s.id === sec.id ? { ...s, ...patch } : s)) });
  }
  function edit(patch: Partial<Cell>) {
    if (!selection.length) setOptions({ ...options, ...patch });
    else part({ notes: notes.map((n, i) => (selection.includes(i) ? { ...n, ...patch } : n)) });
  }
  function insert(batch: Cell[], at = selection.length ? Math.min(...selection) : notes.length) {
    if (batch.length + notes.length > 256) {
      setMessage('Limit of 256 cells per section');
      return;
    }
    if (!batch.length) return;
    part({
      notes: [...notes.slice(0, at), ...batch.map((n) => ({ ...n, id: uid() })), ...notes.slice(at)],
    });
    setSelection([]);
    setOptions({ ...options, sahitya: '', jathi: '' });
  }
  function enter() {
    try {
      const batch = parseNotes(input, options, slug, caps);
      if (batch.length + notes.length > 256) throw Error('Limit of 256 cells per section');
      insert(batch);
      setInput('');
    } catch (e) {
      setMessage(String(e));
    }
  }
  function remove() {
    part({ notes: notes.filter((_, i) => !selection.includes(i)) });
    setSelection([]);
  }
  const selected = notes.filter((_, i) => selection.includes(i));
  function move(to: number) {
    if (to < 0 || to > notes.length - selected.length) return;
    const rest = notes.filter((_, i) => !selection.includes(i));
    rest.splice(to, 0, ...selected);
    part({ notes: rest });
    setSelection(selected.map((_, i) => to + i));
  }
  function undo(redo = false) {
    const src = redo ? future : past,
      next = src.at(-1);
    if (!next) return;
    if (redo) {
      setPast([...past, d]);
      setFuture(src.slice(0, -1));
    } else {
      setFuture([...future, d]);
      setPast(src.slice(0, -1));
    }
    setSelection([]);
    setIndex(Math.min(index, next.sections.length - 1));
    persist(next);
  }
  return (
    <section
      className="ns"
      onKeyDown={(e) => {
        if (
          preview ||
          locked ||
          print ||
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLSelectElement ||
          e.target instanceof HTMLTextAreaElement
        )
          return;
        const key = e.key.toLowerCase();
        if (e.ctrlKey || e.metaKey) {
          if (key === 'z' || key === 'y') undo(e.shiftKey || key === 'y');
          else if (key === 'p') setPrint(true);
          else if (key === 'a') setSelection(notes.map((_, i) => i));
          else if ((key === 'c' || key === 'x') && selected.length) {
            setClip(selected);
            if (key === 'x') remove();
          } else if (key === 'v' && clip.length) insert(clip);
          else return;
        } else if (key === 'escape') setSelection([]);
        else if ((key === 'delete' || key === 'backspace') && current) remove();
        else if ((key === 'arrowright' || key === 'arrowleft') && notes.length) {
          const i = Math.min(
            notes.length - 1,
            Math.max(0, (selection[0] ?? -1) + (key === 'arrowright' ? 1 : -1)),
          );
          setSelection([i]);
          e.currentTarget.querySelector<HTMLButtonElement>('[data-cell="' + i + '"]')?.focus();
        } else return;
        e.preventDefault();
      }}
    >
      <header className="ns-row">
        <div className="ns-brand">
          <small>NADAVERSE　/　{ml ? 'നൊട്ടേഷൻ' : 'NOTATION STUDIO'}</small>
          <h1>NadaScript</h1>
        </div>
        {standalone ? <Link href="/">← NadaVerse</Link> : <Link href="/nadascript">Full studio ↗</Link>}
        <button onClick={toggleLang}>{ml ? 'English' : 'മലയാളം'}</button>
        {<Picker title={'Script'} value={script} values={Object.keys(scripts)} onChange={setScript} />}
        <button aria-pressed={print} onClick={() => setPrint(!print)}>
          {print ? 'Back to score' : 'Print & export'}
        </button>
      </header>
      <div aria-live="polite" className="ns-status">
        {preview
          ? 'Read only'
          : d.cloud
            ? dirty
              ? 'Unsaved account changes'
              : 'Account · ' + d.editorial_status
            : status}
        　{message}
      </div>
      {preview ? (
        <div className="ns-row">
          <button onClick={() => open(local[0] ?? blank(tonic))}>Close preview</button>
        </div>
      ) : (
        <ScoreLibrary
          dirty={dirty}
          lock={lock}
          doc={d}
          local={local}
          open={open}
          replace={(row) => {
            if (row.id === d.id) open(row, false, true);
          }}
          report={setMessage}
          ml={ml}
          remove={async (id) => {
            try {
              const rows = await drafts(id);
              setLocal(rows);
              if (id === d.id) open(rows[0] ?? blank(tonic), false, true);
            } catch {
              setMessage('Delete failed');
            }
          }}
        />
      )}
      {print ? (
        <ScorePrint doc={d} script={script} />
      ) : (
        <>
          <fieldset disabled={preview || locked} className="ns-panel">
            <div className="ns-row">
              <label className="ns-wide">
                {ml ? 'ശീർഷകം' : 'Title'}
                <input
                  maxLength={200}
                  value={d.title}
                  onChange={(e) => change({ title: e.target.value })}
                />
              </label>
              <label>
                {ml ? 'രചയിതാവ്' : 'Composer'}
                <input
                  maxLength={120}
                  value={d.composer}
                  onChange={(e) => change({ composer: e.target.value })}
                />
              </label>
              <label>
                Collection
                <input
                  maxLength={100}
                  value={d.collection}
                  onChange={(e) => change({ collection: e.target.value })}
                />
              </label>
            </div>
            <div className="ns-row">
              <label>
                {ml ? 'രാഗം' : 'Raga'}
                <input
                  list={'ragas-' + d.id}
                  maxLength={100}
                  value={d.raga_slug}
                  onChange={(e) => change({ raga_slug: e.target.value })}
                />
              </label>
              <datalist id={'ragas-' + d.id}>
                {ragas.map((r) => (
                  <option key={r.slug} value={r.slug}>
                    {r.canonicalName}
                  </option>
                ))}
              </datalist>
              <label>
                {ml ? 'താളം' : 'Tala'}
                <select
                  value={d.tala_slug}
                  onChange={(e) => {
                    const t = talas[e.target.selectedIndex];
                    if (d.sections.some((s) => (s.eduppu ?? 0) >= t.totalAksharas)) {
                      setMessage('Reduce the section offsets before switching to a shorter tala.');
                      return;
                    }
                    change({ tala_slug: t.slug, tala_aksharas: t.totalAksharas });
                  }}
                >
                  {talas.map((t) => (
                    <option key={t.slug} value={t.slug}>
                      {t.slug} · {t.totalAksharas}
                    </option>
                  ))}
                </select>
              </label>
              {
                <Picker
                  title={'Nadai'}
                  value={d.nadai}
                  values={['tisra', 'chatusra', 'khanda', 'misra', 'sankirna']}
                  onChange={(nadai) => change({ nadai })}
                />
              }
              {
                <Picker
                  title={'Kalam'}
                  value={d.kalam}
                  values={[1, 2, 3]}
                  onChange={(v) => change({ kalam: +v })}
                />
              }
              {
                <Picker
                  title={'Shruti'}
                  value={d.tonic}
                  values={TONIC_OPTIONS.map((t) => t.name)}
                  onChange={(tonic) => change({ tonic })}
                />
              }
              <label>
                BPM · {d.bpm}
                <input
                  type="range"
                  min={30}
                  max={300}
                  value={d.bpm}
                  onChange={(e) => change({ bpm: +e.target.value })}
                />
              </label>
            </div>
          </fieldset>
          {!preview && (
            <details>
              <summary>Classroom · {d.shared_group_id ? 'Shared' : 'Private'}</summary>
              <button
                disabled={locked}
                onClick={() =>
                  api('/teaching/groups/teaching')
                    .then((rows) => {
                      setGroups(rows);
                      if (!rows.length) setMessage('Create a teaching group first.');
                    })
                    .catch((e) => setMessage(String(e)))
                }
              >
                Load my classes
              </button>
              <select
                disabled={locked}
                aria-label="Classroom"
                value={d.shared_group_id || ''}
                onChange={(e) => change({ shared_group_id: e.target.value || null })}
              >
                <option value="">No class</option>
                {d.shared_group_id && !groups.some((g) => g.id === d.shared_group_id) && (
                  <option value={d.shared_group_id}>Current class</option>
                )}
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
              <p>
                Save to account to apply sharing. Active members can read the score in My scripts →
                Class.
              </p>
            </details>
          )}
          <ScorePractice doc={d} index={index} selection={selection} highlight={setHighlight} ml={ml} />
          <fieldset disabled={locked}>
            <div className="ns-row">
              {d.sections.map((s, i) => (
                <button
                  aria-pressed={index === i}
                  key={s.id}
                  onClick={() => {
                    setIndex(i);
                    setSelection([]);
                  }}
                >
                  {s.name || 'Section ' + (i + 1)}
                </button>
              ))}
              {!preview && (
                <button
                  disabled={d.sections.length >= 12}
                  onClick={() => {
                    change({
                      sections: [
                        ...d.sections,
                        { id: uid(), name: 'Section ' + (d.sections.length + 1), notes: [] },
                      ],
                    });
                    setIndex(d.sections.length);
                    setSelection([]);
                  }}
                >
                  + Section
                </button>
              )}
            </div>
            {!preview && (
              <div className="ns-row">
                <label>
                  Section
                  <input
                    maxLength={80}
                    value={sec.name}
                    onChange={(e) => part({ name: e.target.value })}
                  />
                </label>
                <label>
                  Raga override
                  <input
                    list={'ragas-' + d.id}
                    placeholder={d.raga_slug}
                    value={sec.raga || ''}
                    maxLength={100}
                    onChange={(e) => part({ raga: e.target.value })}
                  />
                </label>
                {index > 0 && (
                  <label>
                    <input
                      type="checkbox"
                      checked={!!sec.continuation}
                      onChange={(e) => part({ continuation: e.target.checked, eduppu: 0 })}
                    />
                    Continue previous cycle
                  </label>
                )}
                {!sec.continuation && (
                  <label>
                    Eduppu
                    <select value={sec.eduppu ?? 0} onChange={(e) => part({ eduppu: +e.target.value })}>
                      {offsets.map((v) => (
                        <option key={v} value={v}>
                          {v ? formatBeat(v) : 'Samam'}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <button
                  disabled={d.sections.length === 1}
                  onClick={() => {
                    if (confirm('Remove this section?')) {
                      change({
                        sections: d.sections
                          .filter((s) => s.id !== sec.id)
                          .map((s, i) => (i ? s : { ...s, continuation: false })),
                      });
                      setSelection([]);
                      setIndex(0);
                    }
                  }}
                >
                  Remove section
                </button>
                <button disabled={!past.length} onClick={() => undo()}>
                  Undo
                </button>
                <button disabled={!future.length} onClick={() => undo(true)}>
                  Redo
                </button>
              </div>
            )}
            <div className="ns-score">
              <div className="ns-row">
                <strong>{sec.name}</strong>
                <span>
                  {formatBeat(total)} aksharas · {groupsFor(d.tala_slug).join(' + ')} · start +
                  {formatBeat(start)} ·{' '}
                  {continues
                    ? 'continues'
                    : remainder
                      ? formatBeat(d.tala_aksharas - remainder) + ' to complete cycle'
                      : notes.length
                        ? 'aligned'
                        : 'empty'}
                </span>
              </div>
              {rows.map((segments, row) => (
                <div key={row} className="ns-cycle">
                  <small>Cycle {row + 1}</small>
                  <div className="ns-grid">
                    {segments.map(({ note: n, held, length, boundary, index: i, start }) => (
                      <button
                        key={start}
                        data-cell={i}
                        data-anga={accent(d.tala_slug, start % d.tala_aksharas)}
                        data-speed={n.aksharas <= 0.25 ? 2 : n.aksharas <= 0.5 ? 1 : 0}
                        aria-pressed={selection.includes(i)}
                        data-playing={highlight === n.id}
                        className={boundary ? 'ns-end' : ''}
                        draggable={!preview}
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', String(i));
                        }}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (preview) return;
                          const from = e.dataTransfer.getData('text/plain');
                          if (!/^\d+$/.test(from) || !notes[+from]) return;
                          const next = [...notes];
                          next.splice(i, 0, next.splice(+from, 1)[0]);
                          part({ notes: next });
                          setSelection([i]);
                        }}
                        onClick={(e) => {
                          if (preview) return;
                          setSelection(
                            e.shiftKey && selection.length
                              ? Array.from(
                                  { length: Math.abs(selection[0] - i) + 1 },
                                  (_, j) => selection[0] + Math.sign(i - selection[0]) * j,
                                )
                              : multi
                                ? selection.includes(i)
                                  ? selection.filter((k) => k !== i)
                                  : [...selection, i]
                                : selection[0] === i
                                  ? []
                                  : [i],
                          );
                        }}
                      >
                        <small>
                          {formatBeat((start % d.tala_aksharas) + 1)} · {formatBeat(length)}
                        </small>
                        <b>{held ? '—' : label(n, script)}</b>
                        <small>{n.gamaka !== 'none' && n.gamaka}</small>
                        <span>{!held && n.sahitya}</span>
                        <span>{!held && n.jathi}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {!notes.length && (
                <p>{ml ? 'സ്വരങ്ങൾ താഴെ ചേർക്കുക' : 'Choose a swara below or type a phrase to begin.'}</p>
              )}
            </div>
            {!preview && (
              <>
                <div className="ns-row">
                  <button aria-pressed={multi} onClick={() => setMulti(!multi)}>
                    Multi-select
                  </button>
                  <button onClick={() => setSelection([])}>Append mode</button>
                  <button disabled={!current} onClick={() => move(Math.min(...selection) - 1)}>
                    ← Move
                  </button>
                  <button disabled={!current} onClick={() => move(Math.min(...selection) + 1)}>
                    Move →
                  </button>
                  <button disabled={!current} onClick={() => setClip(selected)}>
                    Copy
                  </button>
                  <button
                    disabled={!current}
                    onClick={() => {
                      setClip(selected);
                      remove();
                    }}
                  >
                    Cut
                  </button>
                  <button disabled={!clip.length} onClick={() => insert(clip)}>
                    Paste
                  </button>
                  <button
                    disabled={!current}
                    onClick={() => insert(selected, Math.max(...selection) + 1)}
                  >
                    Duplicate
                  </button>
                  <button disabled={!current} onClick={remove}>
                    Delete
                  </button>
                </div>
                <div className="ns-panel">
                  <p>
                    {current
                      ? 'Editing ' + selection.length + ' selected · keys insert before selection'
                      : 'New note settings'}
                  </p>
                  <div className="ns-row">
                    {current && (
                      <Picker
                        title={'Swara'}
                        value={current.swara}
                        values={tokens}
                        onChange={(swara) => edit({ swara })}
                      />
                    )}
                    {
                      <Picker
                        title={'Octave'}
                        value={opt.octave}
                        values={octaves}
                        onChange={(v) => edit({ octave: v as Cell['octave'] })}
                      />
                    }
                    {
                      <Picker
                        title={'Duration'}
                        value={opt.aksharas}
                        values={durations}
                        onChange={(v) => edit({ aksharas: +v })}
                      />
                    }
                    {
                      <Picker
                        title={'Gamaka'}
                        value={opt.gamaka}
                        values={ornaments}
                        onChange={(v) => edit({ gamaka: v as Cell['gamaka'] })}
                      />
                    }
                    <label>
                      Sahitya
                      <input
                        maxLength={60}
                        value={opt.sahitya}
                        onChange={(e) => edit({ sahitya: e.target.value })}
                      />
                    </label>
                    <label>
                      Jathi
                      <input
                        maxLength={60}
                        value={opt.jathi || ''}
                        onChange={(e) => edit({ jathi: e.target.value })}
                      />
                    </label>
                  </div>
                  <div className="ns-keys">
                    {tokens.map((swara) => (
                      <button
                        key={swara}
                        data-scale={scale.includes(swara)}
                        aria-label={swara}
                        onClick={() => insert([{ ...options, id: uid(), swara }])}
                      >
                        {label({ ...options, id: '', swara }, script)}
                      </button>
                    ))}
                  </div>
                  <p>
                    {raga?.canonicalName} · {raga?.arohanam}　{raga?.avarohanam}　, hold　– rest
                  </p>
                  <div className="ns-row">
                    <input
                      className="ns-wide"
                      aria-label="Phrase"
                      value={input}
                      placeholder="Token · R1:0.5   Upper · S'   Lower · P.   Separate with spaces"
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') enter();
                      }}
                    />
                    <button onClick={enter}>Insert phrase</button>
                  </div>
                  <p>
                    Type compact swaras in the current raga. Use a number for exceptions or ambiguous
                    variants. Add :1/3 for a triplet, . or .. below and ' or '' above. Comma holds,
                    semicolon holds twice, hyphen rests.
                  </p>
                  <div className="ns-row">
                    <label>
                      <input
                        type="checkbox"
                        checked={caps}
                        onChange={(e) => setCaps(e.target.checked)}
                      />{' '}
                      Capitals in upper octave
                    </label>
                    <span>
                      {d.nadai} · {current ? 'Set selection' : 'Set entry speed'}
                    </span>
                    {grid.map((v, i) => (
                      <button
                        key={v}
                        aria-pressed={v === opt.aksharas}
                        onClick={() => edit({ aksharas: v })}
                      >
                        {2 ** i}× · {formatBeat(v)}
                      </button>
                    ))}
                  </div>
                  <details>
                    <summary>Align sahitya and jathi</summary>
                    <p>
                      Start at the first selected cell or the beginning. Separate syllables with spaces
                      and use _ for an empty cell.
                    </p>
                    <div className="ns-row">
                      <input
                        className="ns-wide"
                        aria-label="Syllables"
                        value={lyrics}
                        onChange={(e) => setLyrics(e.target.value)}
                      />
                      {(['sahitya', 'jathi'] as const).map((field) => (
                        <button
                          key={field}
                          onClick={() => {
                            try {
                              part({
                                notes: alignText(
                                  notes,
                                  field,
                                  lyrics,
                                  selection.length ? Math.min(...selection) : 0,
                                ),
                              });
                              setLyrics('');
                            } catch (error) {
                              setMessage(String(error));
                            }
                          }}
                        >
                          Apply {field}
                        </button>
                      ))}
                    </div>
                    <p>
                      {notes
                        .map((n) => n.sahitya)
                        .filter(Boolean)
                        .join(' ')}
                    </p>
                  </details>
                  <details>
                    <summary>Keyboard shortcuts</summary>
                    <p>
                      Focus a cell. Use arrows to move, Shift-click to select a range, Delete to remove
                      and Esc to clear. Ctrl or ⌘ with A selects all, C/X/V copies, cuts and pastes
                      within the score, Z undoes, Shift-Z redoes and P opens export.
                    </p>
                  </details>
                  {raga && outside.length > 0 && (
                    <p>
                      Check against the displayed scale · {outside.join(', ')}. Exceptions are allowed.
                    </p>
                  )}
                  <details>
                    <summary>Practice phrases</summary>
                    <div className="ns-row">
                      {phrases.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => insert(p.notes.map((n) => ({ ...n, id: uid() })))}
                        >
                          {p.ragaName} · {p.category}
                        </button>
                      ))}
                    </div>
                  </details>
                </div>
              </>
            )}
          </fieldset>
        </>
      )}
    </section>
  );
}

const Picker = ({
  title,
  value,
  values,
  onChange,
}: {
  title: string;
  value: string | number;
  values: (string | number)[];
  onChange: (v: string) => void;
}) => (
  <label>
    {title}
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      {values.map((v) => (
        <option key={v} value={v}>
          {title === 'Duration' ? formatBeat(+v) : v}
        </option>
      ))}
    </select>
  </label>
);

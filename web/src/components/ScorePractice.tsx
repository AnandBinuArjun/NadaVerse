'use client';
import { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../lib/audioEngine';
import { detectPitch, centsBetween } from '../lib/pitchDetector';
import { base, ratio, secondsPerBeat, timeline, performanceNotes } from '../lib/scoreOutput';
import { ticks, TICKS, accent } from '../lib/rhythm';
import { type Score, sectionTimes } from '../lib/score';
import { api } from '../lib/scoreStore';

export function ScorePractice({
  doc,
  index,
  selection,
  highlight,
  ml,
}: {
  doc: Score;
  index: number;
  selection: number[];
  highlight: (id: string) => void;
  ml: boolean;
}) {
  const [metronome, setMetronome] = useState(false),
    [lead, setLead] = useState(0);
  const [mode, setMode] = useState('Score'),
    [voice, setVoice] = useState<'neutral' | 'violin' | 'vocal'>('vocal');
  const [playing, setPlaying] = useState(false),
    [mic, setMic] = useState(false),
    [readout, setReadout] = useState(''),
    [seconds, setSeconds] = useState(0);
  const session = useRef<AbortController | null>(null);
  useEffect(() => {
    setSeconds(0);
    return () => {
      session.current?.abort();
    };
  }, [doc, index]);
  async function play() {
    const controller = new AbortController();
    session.current = controller;
    const signal = controller.signal;
    let stream: MediaStream | undefined, source: MediaStreamAudioSourceNode | undefined;
    let timer = 0,
      started = 0;
    const handles = new Set<{ stop: () => void }>();
    signal.onabort = () => {
      clearInterval(timer);
      handles.forEach((h) => h.stop());
      source?.disconnect();
      stream?.getTracks().forEach((t) => t.stop());
      highlight('');
      setPlaying(false);
      if (started) setSeconds(Math.floor((performance.now() - started) / 1000));
    };
    setPlaying(true);
    setReadout('');
    try {
      await audioEngine.unlockAudio();
      if (signal.aborted) return;
      const ctx = audioEngine.getContext();
      let analyser: AnalyserNode | undefined;
      if (mic) {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (signal.aborted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        source = ctx.createMediaStreamSource(stream);
        analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        source.connect(analyser);
      }
      const buffer = new Float32Array(2048);
      const range = mode === 'Loop selection';
      const looping = range || mode === 'Loop';
      const section = doc.sections[index];
      const slice = range
        ? section.notes.slice(Math.min(...selection), Math.max(...selection) + 1)
        : section.notes;
      const offset = sectionTimes(doc)[index].start;
      const pickup = range ? 0 : section.continuation ? offset : (section.eduppu ?? 0);
      const parts =
        mode === 'Score'
          ? doc.sections
          : [{ ...section, notes: slice, continuation: false, eduppu: pickup }];
      const events = timeline(performanceNotes({ ...doc, sections: parts }));
      if (!events.length) {
        controller.abort();
        return;
      }
      const last = events.at(-1)!;
      const length = (ticks(last.start) + ticks(last.n.aksharas)) / TICKS;
      const clicks: { at: number; level: number }[] = [];
      let elapsed = 0;
      const phase = range
        ? ticks(offset) +
          section.notes.slice(0, Math.min(...selection)).reduce((a, n) => a + ticks(n.aksharas), 0)
        : 0;
      for (const [i, part] of parts.entries()) {
        if (!part.notes.length) continue;
        const end =
          elapsed + ticks(part.eduppu ?? 0) + part.notes.reduce((a, n) => a + ticks(n.aksharas), 0);
        let position = phase;
        if (part.continuation) position = ticks(sectionTimes(doc)[i].start);
        for (let t = elapsed + ((TICKS - (position % TICKS)) % TICKS); t < end; t += TICKS) {
          clicks.push({
            at: t / TICKS,
            level: accent(doc.tala_slug, ((position + t - elapsed) / TICKS) % doc.tala_aksharas),
          });
        }
        elapsed = end;
      }
      const beat = secondsPerBeat(doc);
      let origin = ctx.currentTime + 0.08 + lead * beat,
        next = 0,
        current = 0,
        sample = 0,
        clickIndex = 0;
      function click(at: number, level: number) {
        const osc = ctx.createOscillator(),
          gain = ctx.createGain();
        osc.frequency.value = [650, 920, 1250][level];
        gain.gain.setValueAtTime(0.09, at);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.04);
        osc.connect(gain).connect(ctx.destination);
        handles.add(osc);
        osc.onended = () => {
          handles.delete(osc);
          osc.disconnect();
          gain.disconnect();
        };
        osc.start(at);
        osc.stop(at + 0.045);
      }
      for (let c = 0; c < lead; c++) click(origin - (lead - c) * beat, c ? 0 : 2);
      started = performance.now();
      function tick() {
        const now = ctx.currentTime;
        if (now >= origin + length * beat) {
          if (!looping) {
            controller.abort();
            return;
          }
          origin += Math.floor((now - origin) / (length * beat)) * length * beat;
          next = current = clickIndex = 0;
        }
        if (metronome)
          while (clickIndex < clicks.length && origin + clicks[clickIndex].at * beat <= now + 0.15) {
            const c = clicks[clickIndex++];
            click(origin + c.at * beat, c.level);
          }
        while (next < events.length && origin + events[next].start * beat <= now + 0.15) {
          const { n, start, duration } = events[next++];
          if (!mic && ratio(n)) {
            audioEngine.setTonic(base(doc));
            const handle = audioEngine.scheduleSwaraNote(
              origin + start * beat,
              ratio(n),
              duration * beat * 0.96,
              n.gamaka === 'none' ? undefined : { type: n.gamaka },
              voice,
            );
            handles.add(handle);
            setTimeout(() => handles.delete(handle), duration * beat * 1000 + 250);
          }
        }
        if (now < origin) {
          setReadout('Count in');
          return;
        }
        while (current + 1 < events.length && origin + events[current + 1].start * beat <= now)
          current++;
        const cell = events[current].n;
        highlight(cell.id);
        if (!cell.id) {
          setReadout('Eduppu');
          return;
        }
        if (mode === 'Score' && !doc.sections[index].notes.some((n) => n.id === cell.id)) {
          const part = doc.sections.find((s) => s.notes.some((n) => n.id === cell.id));
          if (part) setReadout(part.name + ' · ' + cell.swara);
        } else if (!mic) setReadout('');
        if (analyser && now - sample > 0.12) {
          sample = now;
          analyser.getFloatTimeDomainData(buffer);
          const hz = detectPitch(buffer, ctx.sampleRate);
          setReadout(
            hz && ratio(cell)
              ? Math.round(centsBetween(hz, base(doc) * ratio(cell))) + ' cents from straight pitch'
              : 'Listening…',
          );
        }
      }
      timer = window.setInterval(tick, 25);
      tick();
    } catch {
      controller.abort();
      setReadout('Audio unavailable. Check microphone permission.');
    }
  }
  return (
    <div className="ns-row">
      <button
        className="ns-gold"
        disabled={!playing && mode === 'Loop selection' && !selection.length}
        onClick={() => (playing ? session.current?.abort() : void play())}
      >
        {playing ? (ml ? 'നിർത്തുക' : 'Stop') : ml ? 'പ്ലേ' : 'Play'}
      </button>
      <select
        aria-label="Playback range"
        disabled={playing}
        value={mode}
        onChange={(e) => setMode(e.target.value)}
      >
        <option>Score</option>
        <option>Section</option>
        <option>Loop</option>
        <option>Loop selection</option>
      </select>
      <select
        aria-label="Instrument"
        disabled={playing || mic}
        value={voice}
        onChange={(e) => setVoice(e.target.value as typeof voice)}
      >
        <option>vocal</option>
        <option>violin</option>
        <option>neutral</option>
      </select>
      <label>
        Count-in
        <select value={lead} disabled={playing} onChange={(e) => setLead(+e.target.value)}>
          {[0, 2, 4, 8].map((n) => (
            <option key={n} value={n}>
              {n ? n + ' beats' : 'Off'}
            </option>
          ))}
        </select>
      </label>
      <label>
        <input
          type="checkbox"
          checked={metronome}
          disabled={playing}
          onChange={(e) => setMetronome(e.target.checked)}
        />{' '}
        Tala clicks
      </label>
      {mode === 'Loop selection' && (
        <span>
          {selection.length
            ? 'Cells ' + (1 + Math.min(...selection)) + '–' + (1 + Math.max(...selection))
            : 'Select cells to loop'}
        </span>
      )}
      <label>
        <input
          type="checkbox"
          disabled={playing}
          checked={mic}
          onChange={(e) => setMic(e.target.checked)}
        />{' '}
        Mic practice · silent guide
      </label>
      <span>{readout}</span>
      {!playing && seconds > 0 && (
        <button
          onClick={async () => {
            try {
              await api('/practice/sessions', 'POST', {
                focus: doc.title.slice(0, 150),
                tonic: doc.tonic,
                tala_id: doc.tala_slug,
                duration_seconds: seconds,
              });
              setSeconds(0);
              setReadout('Practice logged');
            } catch (e) {
              setReadout(String(e));
            }
          }}
        >
          Log {seconds}s to account
        </button>
      )}
    </div>
  );
}

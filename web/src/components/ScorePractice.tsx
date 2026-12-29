'use client';
import { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../lib/audioEngine';
import { detectPitch, centsBetween } from '../lib/pitchDetector';
import { base, ratio, secondsPerBeat, timeline } from '../lib/scoreOutput';
import { type Score } from '../lib/score';
import { api } from '../lib/scoreStore';

export function ScorePractice({
  doc,
  index,
  highlight,
  ml,
}: {
  doc: Score;
  index: number;
  highlight: (id: string) => void;
  ml: boolean;
}) {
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
      const beat = secondsPerBeat(doc);
      const events = timeline(
        (mode === 'Score' ? doc.sections : [doc.sections[index]]).flatMap((s) => s.notes),
      );
      if (!events.length) {
        controller.abort();
        return;
      }
      const last = events.at(-1)!;
      const length = (last.start + last.n.aksharas) * beat;
      let origin = ctx.currentTime + 0.08,
        next = 0,
        current = 0,
        sample = 0;
      started = performance.now();
      function tick() {
        const now = ctx.currentTime;
        if (now >= origin + length) {
          if (mode !== 'Loop') {
            controller.abort();
            return;
          }
          origin += length;
          next = current = 0;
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
        while (current + 1 < events.length && origin + events[current + 1].start * beat <= now)
          current++;
        const cell = events[current].n;
        highlight(cell.id);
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
      <button className="ns-gold" onClick={() => (playing ? session.current?.abort() : void play())}>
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

import { useEffect, useRef, useState } from 'react';

const SCENES = {
  four: { title: 'FOUR!', hero: '🏏', bits: ['🔵', '✨', '👏'], note: 'Cracking boundary!' },
  six: { title: 'SIX!', hero: '🚀', bits: ['🎉', '🔥', '⭐', '🎊'], note: 'Out of the park!' },
  wicket: { title: 'OUT!', hero: '☝️', bits: ['💥', '🔴', '😱'], note: 'Wicket falls' },
  wide: { title: 'WIDE', hero: '🙆', bits: ['↔️'], note: 'Extra run' },
  tied: { title: 'MATCH TIED!', hero: '⚡', bits: ['🔥', '⭐', '😮', '✨'], note: 'Scores are level' },
  result: { title: 'MATCH OVER', hero: '🏆', bits: ['🎉', '🎊', '⭐', '👏'] },
};
const DURATION = 2800;
const PIECES = Array.from({ length: 24 }, (_, i) => i);

const sceneOf = (line) => {
  if (line.kind === 'extra') return line.label?.startsWith('Wd') ? 'wide' : null;
  return ['four', 'six', 'wicket'].includes(line.kind) ? line.kind : null;
};

/** Scenes to play when something new arrives: the ball first, then the result. */
function useScenes(match) {
  const [queue, setQueue] = useState([]);
  const seen = useRef(null);

  useEffect(() => {
    if (!match) return;
    const previous = seen.current;
    seen.current = { id: match.id, events: match.eventCount, lines: match.commentary.length, status: match.status, phase: match.phase };
    // Stay quiet on first load. An undo also cancels whatever is playing.
    if (!previous || previous.id !== match.id) return;
    if (match.eventCount < previous.events) {
      setQueue([]);
      return;
    }
    if (match.eventCount === previous.events) return;

    const next = [];
    const line = match.commentary.slice(previous.lines).reverse().find(sceneOf);
    if (line) {
      const kind = sceneOf(line);
      const dismissal = kind === 'wicket' ? line.text.split('OUT! ')[1] : '';
      next.push({ kind, note: dismissal || SCENES[kind].note, key: `${match.rev}-${kind}` });
    }
    if (match.phase === 'tied' && previous.phase !== 'tied') {
      next.push({ kind: 'tied', note: SCENES.tied.note, key: `${match.rev}-tied` });
    }
    if (match.status === 'completed' && previous.status !== 'completed') {
      next.push({ kind: 'result', note: match.result.text, key: `${match.rev}-result` });
    }
    if (next.length) setQueue(next);
  }, [match]);

  const current = queue[0];
  useEffect(() => {
    if (!current) return undefined;
    const timer = setTimeout(() => setQueue((q) => q.slice(1)), DURATION);
    return () => clearTimeout(timer);
  }, [current]);

  return current;
}

/** Full-screen animation for viewers. It never blocks taps. */
export default function Celebration({ match }) {
  const scene = useScenes(match);
  if (!scene) return null;
  const { title, hero, bits } = SCENES[scene.kind];

  return (
    <div key={scene.key} className={`cheer ${scene.kind}`} role="status">
      <div className="cheer-bits" aria-hidden="true">
        {PIECES.map((i) => (
          // Spread the pieces evenly but unevenly timed, without random numbers.
          <span key={i} style={{ '--x': `${(i * 41) % 100}%`, '--delay': `${(i % 8) * 0.09}s`, '--turn': `${((i % 5) - 2) * 90}deg`, '--size': `${1.2 + (i % 4) * 0.35}rem` }}>
            {bits[i % bits.length]}
          </span>
        ))}
      </div>
      <div className="cheer-card">
        <div className="cheer-hero" aria-hidden="true">{hero}</div>
        <div className="cheer-title">{title}</div>
        <div className="cheer-note">{scene.note}</div>
      </div>
    </div>
  );
}

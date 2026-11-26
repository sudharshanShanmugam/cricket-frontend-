import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AtTheCrease, ScoreHero } from '../components/Scoreboard.jsx';
import { Commentary, Scorecard, Squads } from '../components/Scorecard.jsx';
import { Empty, Loading, Tabs } from '../components/ui.jsx';
import { useAuth } from '../lib/auth.jsx';
import { useConnected, useMatch } from '../lib/live.js';

const ALERTS = { four: 'FOUR!', six: 'SIX!', wicket: 'WICKET!' };

/** Big banner when a new boundary, wicket or result arrives. */
function useFlash(match) {
  const [flash, setFlash] = useState(null);
  const seen = useRef(null);

  useEffect(() => {
    if (!match) return;
    const previous = seen.current;
    seen.current = { id: match.id, events: match.eventCount, lines: match.commentary.length };
    // Stay quiet on first load and on undo.
    if (!previous || previous.id !== match.id || match.eventCount <= previous.events) return;
    const fresh = match.commentary.slice(previous.lines);
    const alert = [...fresh].reverse().find((c) => ALERTS[c.kind]);
    if (match.status === 'completed') setFlash({ kind: 'result', text: match.result.text, key: match.rev });
    else if (alert) setFlash({ kind: alert.kind, text: ALERTS[alert.kind], key: match.rev });
  }, [match]);

  useEffect(() => {
    if (!flash) return undefined;
    const timer = setTimeout(() => setFlash(null), 2800);
    return () => clearTimeout(timer);
  }, [flash]);

  return flash;
}

export default function MatchPage() {
  const { id } = useParams();
  const { match, error } = useMatch(id);
  const connected = useConnected();
  const { isAdmin } = useAuth();
  const flash = useFlash(match);
  const [tab, setTab] = useState('live');
  const [copied, setCopied] = useState(false);

  if (!match) {
    return error ? <Empty><p>{error}</p><Link className="btn" to="/">All matches</Link></Empty> : <Loading text="Loading match…" />;
  }

  const share = async () => {
    const data = { title: `${match.teams[0].name} vs ${match.teams[1].name} - live score`, url: location.href };
    try {
      if (navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(data.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      if (e.name !== 'AbortError') window.prompt('Copy this link', data.url);
    }
    return undefined;
  };

  return (
    <>
      {!connected && <p className="offline">Reconnecting to live updates…</p>}
      {flash && <div key={flash.key} className={`flash ${flash.kind}`} role="status">{flash.text}</div>}
      <ScoreHero match={match}>
        <button type="button" className="share" onClick={share}>{copied ? 'Link copied' : 'Share'}</button>
      </ScoreHero>
      {isAdmin && (match.status === 'live' || match.status === 'upcoming') && (
        <Link className="btn primary block" to={`/admin/matches/${match.id}/score`}>Open scoring panel</Link>
      )}
      <AtTheCrease match={match} />
      <Tabs value={tab} onChange={setTab} tabs={[['live', 'Commentary'], ['card', 'Scorecard'], ['squads', 'Squads']]} />
      {tab === 'live' && <Commentary match={match} />}
      {tab === 'card' && <Scorecard match={match} />}
      {tab === 'squads' && <Squads match={match} />}
    </>
  );
}

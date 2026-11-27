import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Celebration from '../components/Celebration.jsx';
import PlayerOfMatch from '../components/PlayerOfMatch.jsx';
import { AtTheCrease, ScoreHero } from '../components/Scoreboard.jsx';
import { Commentary, Scorecard, Squads } from '../components/Scorecard.jsx';
import { Empty, Loading, Tabs } from '../components/ui.jsx';
import { useAuth } from '../lib/auth.jsx';
import { useConnected, useMatch } from '../lib/live.js';

export default function MatchPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  // 'default' means the match was opened directly, e.g. from a shared link.
  const openedDirectly = useLocation().key === 'default';
  const { match, error } = useMatch(id);
  const connected = useConnected();
  const { isAdmin } = useAuth();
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
      {!isAdmin && <Celebration match={match} />}
      <button type="button" className="back" onClick={() => (openedDirectly ? navigate('/') : navigate(-1))}>← Back</button>
      <ScoreHero match={match}>
        <button type="button" className="share" onClick={share}>{copied ? 'Link copied' : 'Share'}</button>
      </ScoreHero>
      {isAdmin && (match.status === 'live' || match.status === 'upcoming') && (
        <Link className="btn primary block" to={`/admin/matches/${match.id}/score`}>Open scoring panel</Link>
      )}
      <PlayerOfMatch match={match} />
      <AtTheCrease match={match} />
      <Tabs value={tab} onChange={setTab} tabs={[['live', 'Commentary'], ['card', 'Scorecard'], ['squads', 'Squads']]} />
      {tab === 'live' && <Commentary match={match} />}
      {tab === 'card' && <Scorecard match={match} />}
      {tab === 'squads' && <Squads match={match} />}
    </>
  );
}

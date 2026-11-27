import { useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyMatches from '../components/EmptyMatches.jsx';
import MatchCard from '../components/MatchCard.jsx';
import { Empty, ErrorNote, Loading, Tabs } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useMatches } from '../lib/live.js';

export default function AdminHome() {
  const { matches, error, reload } = useMatches();
  const [actionError, setActionError] = useState('');
  const [picked, setPicked] = useState(null);

  const groups = {
    live: matches?.filter((m) => m.status === 'live') ?? [],
    upcoming: matches?.filter((m) => m.status === 'upcoming') ?? [],
    // Abandoned matches are finished too.
    results: matches?.filter((m) => m.status === 'completed' || m.status === 'abandoned') ?? [],
  };
  const tab = picked ?? ['live', 'upcoming', 'results'].find((k) => groups[k].length) ?? 'live';

  const remove = async (m) => {
    if (!window.confirm(`Delete ${m.teams[0].name} vs ${m.teams[1].name}? Its scorecard will be lost.`)) return;
    try {
      await api(`/matches/${m.id}`, { method: 'DELETE' });
      setActionError('');
      reload();
    } catch (e) {
      setActionError(e.message);
    }
  };

  return (
    <>
      <h1>Scorer dashboard</h1>
      <div className="two">
        <Link className="btn primary" to="/admin/matches/new">+ New match</Link>
        <Link className="btn" to="/admin/teams">Teams & players</Link>
      </div>
      <ErrorNote>{actionError || error}</ErrorNote>
      {!matches && !error && <Loading />}
      {matches?.length === 0 && <Empty>Add your teams first, then create a match.</Empty>}
      {matches?.length > 0 && (
        <Tabs
          value={tab}
          onChange={setPicked}
          tabs={[
            ['live', `Live (${groups.live.length})`],
            ['upcoming', `Upcoming (${groups.upcoming.length})`],
            ['results', `Completed (${groups.results.length})`],
          ]}
        />
      )}
      {matches?.length > 0 && !groups[tab].length && <EmptyMatches key={tab} tab={tab} />}
      {groups[tab].map((m) => (
        <MatchCard key={m.id} match={m}>
          <Link className="btn primary small" to={`/admin/matches/${m.id}/score`}>
            {{ upcoming: 'Start scoring', live: 'Continue scoring' }[m.status] ?? 'Correct score'}
          </Link>
          {m.status === 'upcoming' && <Link className="btn small" to={`/admin/matches/${m.id}/edit`}>Edit</Link>}
          <button type="button" className="btn small danger" onClick={() => remove(m)}>Delete</button>
        </MatchCard>
      ))}
    </>
  );
}

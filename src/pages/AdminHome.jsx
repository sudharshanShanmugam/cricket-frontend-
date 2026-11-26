import { useState } from 'react';
import { Link } from 'react-router-dom';
import MatchCard from '../components/MatchCard.jsx';
import { Empty, ErrorNote, Loading } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useMatches } from '../lib/live.js';

const ORDER = { live: 0, upcoming: 1, completed: 2, abandoned: 3 };

export default function AdminHome() {
  const { matches, error, reload } = useMatches();
  const [actionError, setActionError] = useState('');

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
      {matches && [...matches].sort((a, b) => ORDER[a.status] - ORDER[b.status]).map((m) => (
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

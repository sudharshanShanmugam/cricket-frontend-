import { useState } from 'react';
import EmptyMatches from '../components/EmptyMatches.jsx';
import MatchCard from '../components/MatchCard.jsx';
import PointsTable from '../components/PointsTable.jsx';
import { Empty, ErrorNote, Loading, Tabs } from '../components/ui.jsx';
import { useConnected, useMatches, usePoints } from '../lib/live.js';

export default function Home() {
  const { matches, error } = useMatches();
  const points = usePoints();
  const connected = useConnected();
  const [picked, setPicked] = useState(null);

  if (!matches) {
    return error ? <Empty><ErrorNote>{error}</ErrorNote><p>Retrying…</p></Empty> : <Loading text="Fetching matches…" />;
  }

  const groups = {
    live: matches.filter((m) => m.status === 'live'),
    upcoming: matches.filter((m) => m.status === 'upcoming'),
    results: matches.filter((m) => m.status === 'completed' || m.status === 'abandoned'),
  };
  const tab = picked ?? ['live', 'upcoming', 'results'].find((k) => groups[k].length) ?? 'live';

  return (
    <>
      {!connected && <p className="offline">Reconnecting to live updates…</p>}
      <Tabs
        value={tab}
        onChange={setPicked}
        tabs={[
          ['live', `Live (${groups.live.length})`],
          ['upcoming', `Upcoming (${groups.upcoming.length})`],
          ['results', `Results (${groups.results.length})`],
          ['points', 'Points'],
        ]}
      />
      {tab === 'points' ? (
        <PointsTable data={points.data} error={points.error} />
      ) : groups[tab].length ? (
        groups[tab].map((m) => <MatchCard key={m.id} match={m} />)
      ) : (
        <EmptyMatches key={tab} tab={tab} />
      )}
    </>
  );
}

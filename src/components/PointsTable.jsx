import { Link } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import AwardCard from './AwardCard.jsx';
import Leaders from './Leaders.jsx';
import MatchCard from './MatchCard.jsx';
import { Empty, ErrorNote, Loading } from './ui.jsx';

const nrrText = (nrr) => `${nrr > 0 ? '+' : ''}${nrr.toFixed(3)}`;
const nrrTone = (nrr) => (nrr > 0 ? 'up' : nrr < 0 ? 'down' : 'even');

/** What happens after the league: the pairing, the final itself, then the champions. */
function Final({ rows, league, final }) {
  const { isAdmin } = useAuth();

  if (final) {
    const champion = final.status === 'completed' ? final.teams[final.winner] : null;
    return (
      <>
        <h2>Final</h2>
        {champion && <p className="champion">🏆 Champions: {champion.name}</p>}
        <MatchCard match={final} />
      </>
    );
  }
  if (!league.complete) return null;

  if (league.tiedForPlace.length) {
    const names = rows.filter((r) => league.tiedForPlace.includes(r.teamId)).map((r) => r.name);
    return (
      <p className="offline">
        {names.join(' and ')} are level on points and NRR. Decide who goes through, then create the final.
      </p>
    );
  }

  const finalists = rows.filter((r) => r.qualified);
  return (
    <div className="card finalists">
      <h2>Final</h2>
      <p>
        <b>{finalists[0].name}</b> <span>vs</span> <b>{finalists[1].name}</b>
      </p>
      {isAdmin && (
        <Link className="btn primary block" to="/admin/matches/new" state={{ stage: 'final', teamIds: finalists.map((r) => r.teamId) }}>
          Create final match
        </Link>
      )}
    </div>
  );
}

/** The leader is shown as the tournament goes on, and confirmed once the final is over. */
function Tournament({ player, final }) {
  const matches = `${player.completed} ${player.completed === 1 ? 'match' : 'matches'}`;
  return (
    <AwardCard
      title="Man of the Tournament"
      icon="🏆"
      player={player}
      shortName={player.shortName}
      teamName={player.teamName}
      note={final?.status === 'completed' ? `Winner after ${matches}.` : `Leading so far, after ${matches}.`}
    />
  );
}

export default function PointsTable({ data, error }) {
  if (!data) {
    return error ? <Empty><ErrorNote>{error}</ErrorNote></Empty> : <Loading text="Fetching points…" />;
  }
  const { rows, league, final, leaders, playerOfTournament } = data;
  if (!rows.length) return <Empty>The table will appear once teams are added.</Empty>;

  return (
    <>
      <h2 className="section-title">Points Table</h2>
      <div className="card points">
        <table aria-label="Points table">
          <thead>
            <tr>
              <th scope="col">Team</th>
              <th scope="col"><abbr title="Matches played">MTS</abbr></th>
              <th scope="col"><abbr title="Won">W</abbr></th>
              <th scope="col"><abbr title="Lost">L</abbr></th>
              <th scope="col"><abbr title="Net run rate">NRR</abbr></th>
              <th scope="col"><abbr title="Points">PTS</abbr></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              // The top places are only marked once the team has played.
              const top = r.position <= league.finalists && r.played > 0;
              const extras = [r.tied && `${r.tied} tied`, r.noResult && `${r.noResult} no result`].filter(Boolean).join(', ');
              return (
                <tr key={r.teamId} className={top ? 'top' : undefined}>
                  <th scope="row">
                    <div className="team-cell">
                      <span className="position">{r.position}</span>
                      <span className="avatar" aria-hidden="true">{r.shortName}</span>
                      <span className="team-label">
                        {r.name}
                        {r.qualified && <span className="badge completed" title="Qualified for the final">Q</span>}
                        {extras && <small>{extras}</small>}
                      </span>
                    </div>
                  </th>
                  <td>{r.played}</td>
                  <td>{r.won}</td>
                  <td>{r.lost}</td>
                  <td className={`nrr ${nrrTone(r.nrr)}`}>{nrrText(r.nrr)}</td>
                  <td><b className="pts">{r.points}</b></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Final rows={rows} league={league} final={final} />
      {playerOfTournament && <Tournament player={playerOfTournament} final={final} />}
      {/* Absent while an older server is still being updated. */}
      {leaders && <Leaders leaders={leaders} />}
    </>
  );
}

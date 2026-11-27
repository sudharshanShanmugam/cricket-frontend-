import { Link } from 'react-router-dom';
import { formatDate, matchTitle, oversLabel, superOverName, superScore, teamScore } from '../lib/format.js';

export function StatusBadge({ status }) {
  const label = { live: 'LIVE', upcoming: 'Upcoming', completed: 'Result', abandoned: 'Abandoned' }[status];
  return <span className={`badge ${status}`}>{label}</span>;
}

export default function MatchCard({ match, children }) {
  return (
    <article className="card match-card">
      <Link to={`/match/${match.id}`}>
        <div className="card-meta">
          <StatusBadge status={match.status} />
          <span>{[matchTitle(match), oversLabel(match.overs), match.venue].filter(Boolean).join(' · ')}</span>
        </div>
        {match.teams.map((team, i) => {
          const score = teamScore(match, i);
          const extra = superScore(match, i);
          return (
            <div key={i} className={`team-row ${match.winner === i ? 'winner' : ''}`}>
              <span className="avatar">{team.shortName}</span>
              <span className="team-name">{team.name}</span>
              {score && (
                <span className="score">
                  <b>{score.runs}/{score.wickets}</b> <small>({score.overs})</small>
                  {extra && (
                    <em className="super-score">{superOverName(extra.superOver)} <strong>{extra.runs}/{extra.wickets}</strong> ({extra.overs})</em>
                  )}
                </span>
              )}
            </div>
          );
        })}
        <p className="card-line">{match.status === 'upcoming' ? formatDate(match.scheduledAt) : match.line || formatDate(match.scheduledAt)}</p>
      </Link>
      {children && <div className="card-actions">{children}</div>}
    </article>
  );
}

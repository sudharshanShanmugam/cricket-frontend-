import { formatDate, matchTitle, oversLabel, superOverName, superScore, teamScore } from '../lib/format.js';
import { StatusBadge } from './MatchCard.jsx';
import { OverBalls } from './ui.jsx';

export function ScoreHero({ match, children }) {
  const inn = match.innings.at(-1);
  let line = '';
  if (match.result) line = match.result.text;
  else if (match.phase === 'tied') line = 'Scores level · Waiting for the decision';
  else if (match.phase === 'innings_break') line = `${inn.superOver ? superOverName(inn.superOver) : 'Innings'} break · Target ${inn.runs + 1}`;
  else if (inn?.chase) line = `${inn.superOver ? `${superOverName(inn.superOver)} · ` : ''}Need ${inn.chase.need} from ${inn.chase.ballsLeft} balls`;
  else if (inn?.superOver) line = `${superOverName(inn.superOver)} in progress`;
  else if (match.toss) line = `${match.teams[match.toss.winner].name} won the toss and chose to ${match.toss.decision}`;
  else line = `Starts ${formatDate(match.scheduledAt)}`;

  return (
    <section className="hero">
      <div className="card-meta">
        <StatusBadge status={match.status} />
        <span>{[matchTitle(match), oversLabel(match.overs), match.venue].filter(Boolean).join(' · ')}</span>
        {children}
      </div>
      {match.teams.map((team, i) => {
        const score = teamScore(match, i);
        const extra = superScore(match, i);
        const batting = match.status === 'live' && inn && !inn.closed && inn.battingTeam === i;
        return (
          <div key={i} className={`hero-team ${batting ? 'batting' : ''} ${score ? '' : 'idle'}`}>
            <span className="team-name">{team.name}{batting && <i aria-label="batting"> 🏏</i>}</span>
            {score ? (
              <span className="score">
                <b data-testid={`score-${i}`}>{score.runs}/{score.wickets}</b> <small>({score.overs_text})</small>
                {extra && (
                  <em className="super-score">{superOverName(extra.superOver)} <strong>{extra.runs}/{extra.wickets}</strong> ({extra.overs_text})</em>
                )}
              </span>
            ) : (
              <span className="score"><small>{match.toss ? 'Yet to bat' : ''}</small></span>
            )}
          </div>
        );
      })}
      <p className="hero-line">{line}</p>
      {inn && match.status === 'live' && !inn.closed && (
        <div className="rates">
          <span>CRR <b>{inn.runRate.toFixed(2)}</b></span>
          {inn.target && <span>Target <b>{inn.target}</b></span>}
          {inn.chase && inn.chase.ballsLeft > 0 && <span>RRR <b>{inn.chase.requiredRate.toFixed(2)}</b></span>}
          <span>Partnership <b>{inn.partnership.runs}</b> ({inn.partnership.balls})</span>
        </div>
      )}
    </section>
  );
}

/** Who is batting, who is bowling, and the balls of the current over. */
export function AtTheCrease({ match }) {
  const inn = match.innings.at(-1);
  if (!inn || inn.closed || match.status !== 'live') return null;
  const ids = inn.lastBatter ? [inn.strikerId] : [inn.strikerId, inn.nonStrikerId];
  const batters = ids.map((id) => inn.batting.find((b) => b.id === id));
  // Between overs, keep showing the bowler who has just finished.
  const bowler = inn.bowling.find((b) => b.id === (inn.bowlerId ?? inn.lastOverBowlerId));
  const over = inn.overs.at(-1);

  return (
    <section className="card">
      <table>
        <thead>
          <tr><th>Batter</th><th>R</th><th>B</th><th>4s</th><th>6s</th><th>SR</th></tr>
        </thead>
        <tbody>
          {batters.map((b, i) =>
            b ? (
              <tr key={b.id}>
                <td className="who">{b.name}{i === 0 && <span className="strike" title="On strike"> *</span>}</td>
                <td><b>{b.runs}</b></td><td>{b.balls}</td><td>{b.fours}</td><td>{b.sixes}</td><td>{b.strikeRate}</td>
              </tr>
            ) : (
              <tr key={i}><td className="who muted" colSpan="6">Waiting for new batter…</td></tr>
            ),
          )}
          {inn.lastBatter && (
            <tr><td className="who muted" colSpan="6">Last batter, playing alone</td></tr>
          )}
        </tbody>
      </table>
      {bowler && (
        <table>
          <thead>
            <tr><th>{inn.bowlerId ? 'Bowler' : 'Last over'}</th><th>O</th><th>M</th><th>R</th><th>W</th><th>Econ</th></tr>
          </thead>
          <tbody>
            <tr>
              <td className="who">{bowler.name}</td>
              <td>{bowler.overs}</td><td>{bowler.maidens}</td><td>{bowler.runs}</td><td><b>{bowler.wickets}</b></td><td>{bowler.economy}</td>
            </tr>
          </tbody>
        </table>
      )}
      {over && (
        <div className="this-over">
          <span>{over.complete ? `Over ${over.number}` : 'This over'}</span>
          <OverBalls balls={over.balls} />
          <b>{over.runs}</b>
        </div>
      )}
    </section>
  );
}

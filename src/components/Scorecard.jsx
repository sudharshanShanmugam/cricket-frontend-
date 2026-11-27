import { superOverName } from '../lib/format.js';
import { Empty } from './ui.jsx';

function Innings({ match, inn }) {
  const x = inn.extras;
  return (
    <section className="card">
      <div className="innings-head">
        <h3>{match.teams[inn.battingTeam].name}{inn.superOver > 0 && <span className="badge upcoming super-tag">{superOverName(inn.superOver)}</span>}</h3>
        <b>{inn.runs}/{inn.wickets} <small>({inn.overs_text} ov)</small></b>
      </div>
      <table>
        <thead><tr><th>Batter</th><th>R</th><th>B</th><th>4s</th><th>6s</th><th>SR</th></tr></thead>
        <tbody>
          {inn.batting.map((b) => (
            <tr key={b.id}>
              <td className="who">
                {b.name}{b.id === inn.strikerId && !inn.closed && <span className="strike"> *</span>}
                <small className={b.status === 'out' ? '' : 'notout'}>{b.status === 'batting' ? 'batting' : b.howOut || b.status}</small>
              </td>
              <td><b>{b.runs}</b></td><td>{b.balls}</td><td>{b.fours}</td><td>{b.sixes}</td><td>{b.strikeRate}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="row"><span>Extras</span><span><b>{x.total}</b> (wd {x.wide}, nb {x.noball}, b {x.bye}, lb {x.legbye})</span></p>
      <p className="row"><span>Total</span><span><b>{inn.runs}/{inn.wickets}</b> · RR {inn.runRate.toFixed(2)}</span></p>
      {inn.yetToBat.length > 0 && (
        <p className="note"><b>{inn.closed ? 'Did not bat' : 'Yet to bat'}:</b> {inn.yetToBat.map((p) => p.name).join(', ')}</p>
      )}
      {inn.fow.length > 0 && (
        <p className="note"><b>Fall of wickets:</b> {inn.fow.map((f) => `${f.runs}-${f.wicket} (${f.name}, ${f.over})`).join(' · ')}</p>
      )}
      <table>
        <thead><tr><th>Bowler</th><th>O</th><th>M</th><th>R</th><th>W</th><th>Econ</th></tr></thead>
        <tbody>
          {inn.bowling.map((b) => (
            <tr key={b.id}>
              <td className="who">{b.name}{(b.wides > 0 || b.noballs > 0) && <small>wd {b.wides}, nb {b.noballs}</small>}</td>
              <td>{b.overs}</td><td>{b.maidens}</td><td>{b.runs}</td><td><b>{b.wickets}</b></td><td>{b.economy}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function Scorecard({ match }) {
  if (!match.innings.length) return <Empty>The scorecard appears once play begins.</Empty>;
  // Latest innings first. Innings are only ever added or removed at the end, so the index is a stable key.
  return match.innings.map((inn, i) => <Innings key={i} match={match} inn={inn} />).reverse();
}

export function Commentary({ match }) {
  if (!match.commentary.length) return <Empty>Ball-by-ball updates will show here.</Empty>;
  return (
    <ol className="card commentary">
      {match.commentary.map((c, i) => (
        <li key={i} className={c.kind}>
          {c.label ? (
            <>
              <span className="over-no">{c.over}</span>
              <span className={`ball ${c.kind}`}>{c.label}</span>
            </>
          ) : null}
          <p>{c.text}</p>
        </li>
      )).reverse()}
    </ol>
  );
}

export function Squads({ match }) {
  return (
    <div className="squads">
      {match.teams.map((team, i) => (
        <section className="card" key={i}>
          <h3>{team.name}</h3>
          <ol>{team.players.map((p) => <li key={p.id}>{p.name}</li>)}</ol>
        </section>
      ))}
    </div>
  );
}

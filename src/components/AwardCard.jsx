import { oversLabel } from '../lib/format.js';

const count = (n, word, plural = `${word}s`) => `${n} ${n === 1 ? word : plural}`;

/** What the winner of an award did, leaving out the parts they took no part in. */
function figures(p) {
  return [
    (p.balls > 0 || p.runs > 0) && ['Batting', `${p.runs} (${p.balls})`, [p.fours && count(p.fours, 'four'), p.sixes && count(p.sixes, 'six', 'sixes')].filter(Boolean).join(', ')],
    p.overs !== '0.0' && ['Bowling', `${p.wickets}/${p.conceded}`, p.overs === '1.0' ? oversLabel(1) : `${p.overs} overs`],
    p.dismissals > 0 && ['Fielding', String(p.dismissals), p.dismissals === 1 ? 'dismissal' : 'dismissals'],
  ].filter(Boolean);
}

export default function AwardCard({ title, icon, player, shortName, teamName, note }) {
  return (
    <section className="card motm" aria-label={title}>
      <p className="motm-title">{icon} {title}</p>
      <div className="motm-player">
        <span className="avatar" aria-hidden="true">{shortName}</span>
        <p>
          <b>{player.name}</b>
          <small>{teamName}</small>
        </p>
      </div>
      <dl>
        {figures(player).map(([label, value, detail]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <b>{value}</b>
              {detail && <small>{detail}</small>}
            </dd>
          </div>
        ))}
      </dl>
      {note && <p className="muted">{note}</p>}
    </section>
  );
}

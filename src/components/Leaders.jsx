function Board({ title, empty, players, value, unit, detail }) {
  return (
    <section>
      <h2 className="section-title">{title}</h2>
      <div className="card leaders">
        {players.length === 0 && <p className="muted">{empty}</p>}
        <ol>
          {players.map((p, i) => (
            <li key={`${p.teamId}:${p.playerId}`}>
              <span className="position">{i + 1}</span>
              <span className="avatar" aria-hidden="true">{p.team}</span>
              <span className="leader-name">
                {p.name}
                <small>{detail(p)}</small>
              </span>
              <span className="leader-value">
                <b>{value(p)}</b>
                <small>{unit(value(p))}</small>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Best players across every match played so far. */
export default function Leaders({ leaders }) {
  return (
    <>
      <Board
        title="Top 3 Batsmen"
        empty="No runs scored yet."
        players={leaders.batters}
        value={(p) => p.runs}
        unit={(n) => (n === 1 ? 'run' : 'runs')}
        detail={(p) => `${p.balls} balls · SR ${p.strikeRate}`}
      />
      <Board
        title="Top 3 Wicket Takers"
        empty="No wickets taken yet."
        players={leaders.bowlers}
        value={(p) => p.wickets}
        unit={(n) => (n === 1 ? 'wicket' : 'wickets')}
        detail={(p) => `${p.overs} overs · ${p.runs} runs given`}
      />
    </>
  );
}

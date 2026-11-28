import { useCallback, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PlayerOfMatch from '../components/PlayerOfMatch.jsx';
import { AtTheCrease, ScoreHero } from '../components/Scoreboard.jsx';
import { Chips, Dropdown, Empty, ErrorNote, Loading, Sheet } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { nameOf, superOverName } from '../lib/format.js';
import { useConnected, useMatch } from '../lib/live.js';

function Toss({ match, send, busy }) {
  const [winner, setWinner] = useState(null);
  const [decision, setDecision] = useState(null);
  return (
    <section className="card form">
      <h2>Toss</h2>
      <p className="muted">Who won the toss?</p>
      <Chips value={winner} onChange={setWinner} options={match.teams.map((t, i) => [i, t.name])} />
      <p className="muted">They chose to</p>
      <Chips value={decision} onChange={setDecision} options={[['bat', 'Bat first'], ['bowl', 'Bowl first']]} />
      <button type="button" className="btn primary block" disabled={busy || winner === null || !decision} onClick={() => send({ type: 'toss', winner, decision })}>
        Confirm toss
      </button>
    </section>
  );
}

function Select({ label, players, value, onChange, exclude }) {
  return (
    <div className="field">
      {label}
      <Dropdown
        label={label}
        placeholder="Select player"
        value={value}
        options={players.filter((p) => p.id !== exclude).map((p) => ({ value: p.id, label: p.name }))}
        onChange={onChange}
      />
    </div>
  );
}

/** Level scores: the scorer or referee decides how the match is settled. */
function TieChoice({ match, send, busy, onSuperOver, onClose }) {
  // A final needs a winner, and league points do not apply to it.
  const league = match.stage !== 'final';
  const again = match.innings.some((i) => i.superOver);

  return (
    <Sheet title="Scores are level" onClose={onClose}>
      <div className="tie-choice">
        <p className="muted">{league ? 'How should this match be decided?' : 'The final needs a winner.'}</p>
        {league && (
          <button type="button" className="btn block" disabled={busy} onClick={() => send({ type: 'abandon' })}>
            <b>Give 1 point each</b>
            <small>The match ends as a tie</small>
          </button>
        )}
        <button type="button" className="btn primary block" disabled={busy} onClick={onSuperOver}>
          <b>{again ? 'Play another Super Over' : 'Play a Super Over'}</b>
          <small>One over each, the winner takes the match</small>
        </button>
      </div>
    </Sheet>
  );
}

function StartInnings({ match, send, busy }) {
  // Innings come in pairs: the match itself, then one pair for each Super Over.
  const played = match.innings.length;
  const previous = match.innings.at(-1);
  const superOver = Math.floor(played / 2);
  const chasing = played % 2 === 1;
  const { winner, decision } = match.toss;
  let batting;
  if (!previous) batting = decision === 'bat' ? winner : 1 - winner;
  // The side that batted second goes first in the next Super Over.
  else batting = chasing ? 1 - previous.battingTeam : previous.battingTeam;
  const stage = chasing ? '2nd innings' : '1st innings';
  const heading = superOver ? `${superOverName(superOver)} · ${stage}` : `Start ${stage}`;
  const [strikerId, setStriker] = useState('');
  const [nonStrikerId, setNonStriker] = useState('');
  const [bowlerId, setBowler] = useState('');
  // The card is remounted for each innings, so the question is asked after every tie.
  const [asking, setAsking] = useState(match.phase === 'tied');
  const closeChoice = useCallback(() => setAsking(false), []);

  return (
    <section className="card form">
      <h2>{heading}</h2>
      <p className="muted">
        {match.teams[batting].name} to bat{chasing ? `, target ${previous.runs + 1}` : ''}
      </p>
      {superOver > 0 && <p className="muted">One over each. 2 wickets end the innings.</p>}
      <Select label="Striker" players={match.teams[batting].players} value={strikerId} onChange={setStriker} exclude={nonStrikerId} />
      <Select label="Non-striker" players={match.teams[batting].players} value={nonStrikerId} onChange={setNonStriker} exclude={strikerId} />
      <Select label="Opening bowler" players={match.teams[1 - batting].players} value={bowlerId} onChange={setBowler} />
      <button
        type="button"
        className="btn primary block"
        disabled={busy || !strikerId || !nonStrikerId || !bowlerId}
        onClick={() => send({ type: 'innings_start', strikerId, nonStrikerId, bowlerId })}
      >
        {superOver ? 'Start Super Over innings' : 'Start innings'}
      </button>
      {match.phase === 'tied' && match.stage !== 'final' && (
        <button type="button" className="btn block finish-tied" disabled={busy} onClick={() => setAsking(true)}>
          Give 1 point each instead
        </button>
      )}
      {asking && <TieChoice match={match} send={send} busy={busy} onSuperOver={closeChoice} onClose={closeChoice} />}
    </section>
  );
}

function PlayerList({ players, onPick, busy, detail }) {
  return (
    <div className="player-list">
      {players.map((p) => (
        <button type="button" key={p.id} disabled={busy} onClick={() => onPick(p.id)}>
          <span>{p.name}</span>
          <small>{detail?.(p.id)}</small>
        </button>
      ))}
    </div>
  );
}

const bowlerChoices = (match, inn) =>
  match.teams[inn.bowlingTeam].players.filter((p) => p.id !== inn.bowlerId);

const bowlerFigures = (inn) => (id) => {
  const b = inn.bowling.find((x) => x.id === id);
  return b ? `${b.overs}-${b.maidens}-${b.runs}-${b.wickets}` : '';
};

const KINDS = ['bowled', 'caught', 'lbw', 'run out', 'stumped', 'hit wicket', 'obstructing the field'];
const KINDS_FOR = {
  wide: ['run out', 'stumped', 'hit wicket', 'obstructing the field'],
  noball: ['run out', 'obstructing the field'],
  bye: ['run out', 'obstructing the field'],
  legbye: ['run out', 'obstructing the field'],
};

function WicketSheet({ match, inn, extra, nbExtra, send, busy, onClose }) {
  const [kind, setKind] = useState(null);
  const [playerOutId, setOut] = useState(inn.strikerId);
  const [fielderId, setFielder] = useState('');
  const [runs, setRuns] = useState(0);
  const either = kind === 'run out' || kind === 'obstructing the field';
  const crease = [inn.strikerId, inn.nonStrikerId].filter(Boolean); // one when the last batter is alone
  const needsFielder = ['caught', 'run out', 'stumped'].includes(kind);
  // A bye or leg bye with no run taken is just an ordinary ball.
  const effectiveExtra = (extra === 'bye' || extra === 'legbye') && runs === 0 ? null : extra;
  const title = extra ? `Wicket (${{ wide: 'wide', noball: 'no ball', bye: 'bye', legbye: 'leg bye' }[extra]})` : 'Wicket';

  const confirm = async () => {
    const ok = await send({
      type: 'ball',
      runs: either ? runs : 0,
      extra: effectiveExtra,
      nbExtra: effectiveExtra === 'noball' && either && runs ? nbExtra : null,
      wicket: { kind, playerOutId: either ? playerOutId : inn.strikerId, fielderId: needsFielder && fielderId ? fielderId : null },
    });
    if (ok) onClose();
  };

  return (
    <Sheet title={title} onClose={onClose}>
      <div className="form">
        <p className="muted">How was the batter out?</p>
        <Chips value={kind} onChange={setKind} options={(KINDS_FOR[extra] ?? KINDS).map((k) => [k, k])} />
        {either && (
          <>
            <p className="muted">Who is out?</p>
            <Chips value={playerOutId} onChange={setOut} options={crease.map((p) => [p, nameOf(match, inn.battingTeam, p)])} />
            <p className="muted">Runs completed before the wicket</p>
            <Chips value={runs} onChange={setRuns} options={[0, 1, 2, 3].map((n) => [n, n])} />
          </>
        )}
        {needsFielder && (
          <Select label={kind === 'stumped' ? 'Wicketkeeper (optional)' : 'Fielder (optional)'} players={match.teams[inn.bowlingTeam].players} value={fielderId} onChange={setFielder} />
        )}
        <button type="button" className="btn danger-solid block" disabled={busy || !kind} onClick={confirm}>Confirm wicket</button>
      </div>
    </Sheet>
  );
}

function Keypad({ match, inn, send, busy }) {
  const [extra, setExtra] = useState(null);
  const [nbExtra, setNbExtra] = useState(null);
  const [ranIt, setRanIt] = useState(false);
  const [wicket, setWicket] = useState(false);
  const closeWicket = useCallback(() => setWicket(false), []);

  const reset = () => {
    setExtra(null);
    setNbExtra(null);
    setRanIt(false);
  };

  const score = async (runs) => {
    const ok = await send({
      type: 'ball',
      runs,
      extra,
      nbExtra: extra === 'noball' && runs ? nbExtra : null,
      ...(ranIt && (runs === 4 || runs === 6) ? { boundary: false } : {}),
    });
    if (ok) reset();
  };

  const toggle = (key) => {
    setExtra((current) => (current === key ? null : key));
    setNbExtra(null);
  };

  const needsRun = extra === 'bye' || extra === 'legbye';
  const label = (n) => {
    if (extra === 'wide') return n ? `Wd+${n}` : 'Wd';
    if (extra === 'noball') return n ? `Nb+${n}` : 'Nb';
    if (extra === 'bye') return `${n}B`;
    if (extra === 'legbye') return `${n}Lb`;
    return n;
  };
  const hint = {
    wide: 'Wide: tap Wd, or add the extra runs the batters took',
    noball: 'No ball: tap Nb, or add the runs scored on it',
    bye: 'Byes: tap how many',
    legbye: 'Leg byes: tap how many',
  }[extra] ?? 'Tap the runs scored off the bat';

  return (
    <section className="card keypad">
      <div className="extras">
        {[['wide', 'Wide'], ['noball', 'No ball'], ['bye', 'Bye'], ['legbye', 'Leg bye']].map(([key, text]) => (
          <button type="button" key={key} className="chip" aria-pressed={extra === key} onClick={() => toggle(key)}>{text}</button>
        ))}
      </div>
      {extra === 'noball' && (
        <Chips value={nbExtra} onChange={setNbExtra} options={[[null, 'Off bat'], ['bye', 'Byes'], ['legbye', 'Leg byes']]} />
      )}
      <p className="muted hint">{hint}</p>
      <div className="runs">
        {[0, 1, 2, 3, 4, 5, 6].map((n) => (
          <button type="button" key={n} className={`pad r${n}`} disabled={busy || (needsRun && n === 0)} onClick={() => score(n)}>{label(n)}</button>
        ))}
        <button type="button" className="pad out" disabled={busy} onClick={() => setWicket(true)}>OUT</button>
      </div>
      {(!extra || (extra === 'noball' && !nbExtra)) && (
        <label className="check"><input type="checkbox" checked={ranIt} onChange={(e) => setRanIt(e.target.checked)} /> Next 4 or 6 was run, not a boundary</label>
      )}
      {wicket && (
        <WicketSheet match={match} inn={inn} extra={extra} nbExtra={nbExtra} busy={busy} onClose={closeWicket}
          send={async (event) => {
            const ok = await send(event);
            if (ok) reset();
            return ok;
          }}
        />
      )}
    </section>
  );
}

function MoreActions({ match, inn, send, busy }) {
  const [sheet, setSheet] = useState(null);
  const close = useCallback(() => setSheet(null), []);
  const act = async (event, question) => {
    if (question && !window.confirm(question)) return;
    if (await send(event)) close();
  };
  const crease = inn && !inn.closed ? [inn.strikerId, inn.nonStrikerId].filter(Boolean) : [];
  // In or after a Super Over the match proper has already finished level.
  const levelScores = match.innings.some((i) => i.superOver);

  return (
    <section className="actions">
      {inn && !inn.closed && (
        <>
          <button type="button" className="btn" disabled={busy || inn.lastBatter} onClick={() => act({ type: 'swap_strike' })}>⇄ Swap strike</button>
          <button type="button" className="btn" disabled={busy || !inn.bowlerId} onClick={() => setSheet('bowler')}>Change bowler</button>
          <button type="button" className="btn" disabled={busy || !crease.length} onClick={() => setSheet('retire')}>Retire batter</button>
          <button type="button" className="btn" disabled={busy} onClick={() => act({ type: 'end_innings' }, 'End this innings now?')}>End innings</button>
        </>
      )}
      {/* While scores are level the start card offers the tie choice instead. */}
      {match.phase !== 'tied' && (
        <button
          type="button"
          className="btn danger"
          disabled={busy}
          onClick={() =>
            act(
              { type: 'abandon' },
              levelScores ? (match.stage === 'final' ? 'Stop here and record the match as a tie?' : 'Stop here and give 1 point each?') : 'Abandon this match? No result will be declared.',
            )
          }
        >
          {levelScores ? 'End as a tie' : 'Abandon match'}
        </button>
      )}

      {sheet === 'bowler' && (
        <Sheet title="Change bowler" onClose={close}>
          <PlayerList players={bowlerChoices(match, inn)} busy={busy} detail={bowlerFigures(inn)} onPick={(bowlerId) => act({ type: 'new_bowler', bowlerId })} />
        </Sheet>
      )}
      {sheet === 'retire' && (
        <Sheet title="Retire batter" onClose={close}>
          {crease.map((batterId) => (
            <div className="retire" key={batterId}>
              <b>{nameOf(match, inn.battingTeam, batterId)}</b>
              <button type="button" className="btn small" disabled={busy} onClick={() => act({ type: 'retire', batterId, kind: 'hurt' })}>Retired hurt</button>
              <button type="button" className="btn small danger" disabled={busy} onClick={() => act({ type: 'retire', batterId, kind: 'out' })}>Retired out</button>
            </div>
          ))}
        </Sheet>
      )}
    </section>
  );
}

export default function Scorer() {
  const { id } = useParams();
  const { match, error: loadError, apply, reload } = useMatch(id);
  const connected = useConnected();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false); // blocks double taps before the buttons re-render

  // One request at a time, tagged with the revision the scorer is looking at.
  const post = async (path, body) => {
    if (inFlight.current) return false;
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      apply(await api(`/matches/${id}/${path}`, { method: 'POST', body: { ...body, rev: match.rev } }));
      navigator.vibrate?.(25);
      return true;
    } catch (e) {
      // The request may or may not have been saved, so show the true score before any retry.
      await reload();
      setError(e.status === 0 ? `${e.message} Check the score before entering that again.` : e.message);
      return false;
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  const send = (event) => post('events', { event });

  if (!match) {
    return loadError ? <Empty><p>{loadError}</p><Link className="btn" to="/admin">Dashboard</Link></Empty> : <Loading />;
  }

  const inn = match.innings.at(-1);
  const done = match.status === 'completed' || match.status === 'abandoned';
  const last = match.commentary.at(-1);
  const props = { match, send, busy };

  return (
    <div className="scorer">
      <div className="scorer-top">
        <Link to="/admin" className="back">← Dashboard</Link>
        <Link to={`/match/${id}`} className="back">Viewer page →</Link>
      </div>
      {!connected && <p className="offline">Connection lost. Reconnecting…</p>}
      <ScoreHero match={match} />
      <ErrorNote>{error}</ErrorNote>
      <AtTheCrease match={match} />

      {match.phase === 'toss' && <Toss {...props} />}
      {['innings_start', 'innings_break', 'tied'].includes(match.phase) && <StartInnings key={match.innings.length} {...props} />}
      {match.phase === 'need_batter' && (
        <section className="card">
          <h2>Select new batter</h2>
          <PlayerList
            players={inn.availableBatters}
            busy={busy}
            detail={(pid) => inn.batting.find((b) => b.id === pid)?.status}
            onPick={(batterId) => send({ type: 'new_batter', batterId })}
          />
        </section>
      )}
      {match.phase === 'need_bowler' && (
        <section className="card">
          <h2>Select bowler for over {Math.floor(inn.legalBalls / 6) + 1}</h2>
          <PlayerList players={bowlerChoices(match, inn)} busy={busy} detail={bowlerFigures(inn)} onPick={(bowlerId) => send({ type: 'new_bowler', bowlerId })} />
        </section>
      )}
      {match.phase === 'ready' && <Keypad key={id} match={match} inn={inn} send={send} busy={busy} />}
      <PlayerOfMatch match={match} />
      {done && (
        <section className="card result-card">
          <h2>{match.result.text}</h2>
          <p className="muted">Made a mistake on the last ball? Undo it below.</p>
        </section>
      )}

      {match.eventCount > 0 && (
        <section className="undo">
          <button type="button" className="btn block" disabled={busy} onClick={() => post('undo', {})}>↶ Undo last action</button>
          {last && <p className="muted">Latest: {last.text}</p>}
        </section>
      )}
      {!done && <MoreActions {...props} inn={inn} />}
    </div>
  );
}

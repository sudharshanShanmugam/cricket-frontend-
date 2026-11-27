import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Chips, Dropdown, Empty, ErrorNote, Loading } from '../components/ui.jsx';
import { api } from '../lib/api.js';

/** Value for <input type="datetime-local"> in the device's own time zone. */
const toLocal = (date) => {
  const d = new Date(date);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

const emptySide = { teamId: '', playerIds: [] };

function TeamPicker({ label, teams, value, other, onChange }) {
  const team = teams.find((t) => t.id === value.teamId);
  const toggle = (id) =>
    onChange({
      ...value,
      playerIds: value.playerIds.includes(id) ? value.playerIds.filter((p) => p !== id) : [...value.playerIds, id],
    });

  return (
    <fieldset>
      <legend>{label}</legend>
      <Dropdown
        label={label}
        placeholder="Select team"
        value={value.teamId}
        options={teams.map((t) => ({ value: t.id, label: t.name, disabled: t.id === other }))}
        onChange={(teamId) => {
          const picked = teams.find((t) => t.id === teamId);
          onChange({ teamId, playerIds: picked?.players.map((p) => p.id) ?? [] });
        }}
      />
      {team && (
        <>
          <p className="muted">Playing today: {value.playerIds.length} of {team.players.length}. Tap to change.</p>
          <div className="chips">
            {team.players.map((p) => (
              <button type="button" key={p.id} className="chip" aria-pressed={value.playerIds.includes(p.id)} onClick={() => toggle(p.id)}>{p.name}</button>
            ))}
          </div>
        </>
      )}
    </fieldset>
  );
}

export default function MatchForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  // Set when the points table opens this form to create the final.
  const preset = useLocation().state;
  const [teams, setTeams] = useState(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([api('/teams'), id ? api(`/matches/${id}`) : null])
      .then(([list, match]) => {
        if (!active) return;
        const sideOf = (i) => {
          const team = list.find((t) => t.id === (match ? match.teams[i].teamId : preset?.teamIds?.[i]));
          if (!team) return emptySide;
          const playing = new Set((match ? match.teams[i] : team).players.map((p) => p.id));
          return { teamId: team.id, playerIds: team.players.filter((p) => playing.has(p.id)).map((p) => p.id) };
        };
        setTeams(list);
        setForm({
          stage: match?.stage ?? preset?.stage ?? 'league',
          title: match?.title ?? (preset?.stage === 'final' ? 'Final' : ''),
          venue: match?.venue ?? '',
          overs: match?.overs ?? 10,
          scheduledAt: toLocal(match?.scheduledAt ?? Date.now()),
          teamA: sideOf(0),
          teamB: sideOf(1),
        });
      })
      .catch((e) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, [id, preset]);

  if (!form) return error ? <Empty><ErrorNote>{error}</ErrorNote></Empty> : <Loading />;

  if (teams.length < 2) {
    return (
      <Empty>
        <p>You need at least two teams before creating a match.</p>
        <Link className="btn primary" to="/admin/teams">Add teams</Link>
      </Empty>
    );
  }

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.teamA.teamId || !form.teamB.teamId) {
      setError('Select both teams');
      return;
    }
    if (form.teamA.playerIds.length < 2 || form.teamB.playerIds.length < 2) {
      setError('Pick at least 2 players in each team');
      return;
    }
    setBusy(true);
    try {
      await api(id ? `/matches/${id}` : '/matches', {
        method: id ? 'PUT' : 'POST',
        body: { ...form, overs: Number(form.overs), scheduledAt: new Date(form.scheduledAt || Date.now()).toISOString() },
      });
      navigate('/admin');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <>
      <Link to="/admin" className="back">← Dashboard</Link>
      <h1>{id ? 'Edit match' : 'New match'}</h1>
      <form className="card form" onSubmit={submit}>
        <fieldset>
          <legend>Match type</legend>
          <Chips value={form.stage} onChange={set('stage')} options={[['league', 'League'], ['final', 'Final']]} />
          <p className="muted">{form.stage === 'final' ? 'The final does not count in the points table.' : 'The result counts in the points table.'}</p>
        </fieldset>
        <TeamPicker label="Team A" teams={teams} value={form.teamA} other={form.teamB.teamId} onChange={set('teamA')} />
        <div className="vs">VS</div>
        <TeamPicker label="Team B" teams={teams} value={form.teamB} other={form.teamA.teamId} onChange={set('teamB')} />
        <fieldset>
          <legend>Overs per innings</legend>
          <Chips value={Number(form.overs)} onChange={set('overs')} options={[5, 6, 8, 10, 15, 20].map((n) => [n, n])} />
          <input type="number" inputMode="numeric" min="1" max="50" required aria-label="Overs" value={form.overs} onChange={(e) => set('overs')(e.target.value)} />
        </fieldset>
        <label>Date and time<input type="datetime-local" value={form.scheduledAt} onChange={(e) => set('scheduledAt')(e.target.value)} /></label>
        <label>Match title (optional)<input value={form.title} maxLength={80} placeholder="e.g. Final" onChange={(e) => set('title')(e.target.value)} /></label>
        <label>Venue (optional)<input value={form.venue} maxLength={80} onChange={(e) => set('venue')(e.target.value)} /></label>
        <ErrorNote>{error}</ErrorNote>
        <button className="btn primary block" disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Create match'}</button>
      </form>
    </>
  );
}

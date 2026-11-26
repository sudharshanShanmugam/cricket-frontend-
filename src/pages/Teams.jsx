import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Empty, ErrorNote, Loading } from '../components/ui.jsx';
import { api } from '../lib/api.js';

const blank = { name: '', shortName: '', players: [] };
const splitNames = (text) => text.split(/[,\n]/).map((n) => n.trim()).filter(Boolean);

function TeamEditor({ team, onDone, onCancel }) {
  const [form, setForm] = useState(team);
  const [entry, setEntry] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Keys keep inputs stable for players who do not have a server id yet.
  const withKeys = (names) => names.map((name) => ({ key: crypto.getRandomValues(new Uint32Array(1))[0], name }));

  const merge = (players, text) => {
    const seen = new Set(players.map((p) => p.name.trim().toLowerCase()));
    const fresh = splitNames(text).filter((n) => !seen.has(n.toLowerCase()) && seen.add(n.toLowerCase()));
    return [...players, ...withKeys(fresh)];
  };

  const add = () => {
    setForm((f) => ({ ...f, players: merge(f.players, entry) }));
    setEntry('');
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    // Include a name that was typed but not yet added.
    const players = merge(form.players, entry)
      .map(({ id, name }) => ({ id, name: name.trim() }))
      .filter((p) => p.name);
    try {
      await api(team.id ? `/teams/${team.id}` : '/teams', {
        method: team.id ? 'PUT' : 'POST',
        body: { name: form.name, shortName: form.shortName, players },
      });
      onDone();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const setPlayer = (index, name) => setForm((f) => ({ ...f, players: f.players.map((p, i) => (i === index ? { ...p, name } : p)) }));

  return (
    <form className="card form" onSubmit={save}>
      <h2>{team.id ? 'Edit team' : 'New team'}</h2>
      <label>
        Team name
        <input value={form.name} maxLength={50} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      </label>
      <label>
        Short name (optional, e.g. TIT)
        <input value={form.shortName} maxLength={5} onChange={(e) => setForm({ ...form, shortName: e.target.value.toUpperCase() })} />
      </label>
      <label>
        Add players
        <span className="inline">
          <input
            value={entry}
            placeholder="Name, or paste many separated by commas"
            onChange={(e) => setEntry(e.target.value)}
            onPaste={(e) => {
              const text = e.clipboardData.getData('text');
              if (!text.includes('\n')) return;
              e.preventDefault();
              setForm((f) => ({ ...f, players: merge(f.players, text) }));
            }}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return;
              e.preventDefault();
              add();
            }}
          />
          <button type="button" className="btn" onClick={add}>Add</button>
        </span>
      </label>
      <p className="muted">{form.players.length} players</p>
      <ol className="player-edit">
        {form.players.map((p, i) => (
          <li key={p.id ?? p.key}>
            <span>{i + 1}</span>
            <input value={p.name} maxLength={40} aria-label={`Player ${i + 1}`} onChange={(e) => setPlayer(i, e.target.value)} />
            <button type="button" className="close" aria-label={`Remove ${p.name}`} onClick={() => setForm((f) => ({ ...f, players: f.players.filter((_, j) => j !== i) }))}>✕</button>
          </li>
        ))}
      </ol>
      <ErrorNote>{error}</ErrorNote>
      <div className="two">
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save team'}</button>
      </div>
    </form>
  );
}

export default function Teams() {
  const [teams, setTeams] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const load = () =>
    api('/teams')
      .then((data) => {
        setTeams(data);
        setError('');
      })
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, []);

  if (editing) {
    return (
      <TeamEditor
        team={editing}
        onCancel={() => setEditing(null)}
        onDone={() => {
          setEditing(null);
          load();
        }}
      />
    );
  }

  const remove = async (team) => {
    if (!window.confirm(`Delete ${team.name}? Existing matches keep their squads.`)) return;
    try {
      await api(`/teams/${team.id}`, { method: 'DELETE' });
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <>
      <Link to="/admin" className="back">← Dashboard</Link>
      <h1>Teams & players</h1>
      <button type="button" className="btn primary block" onClick={() => setEditing(blank)}>+ New team</button>
      <ErrorNote>{error}</ErrorNote>
      {!teams && !error && <Loading />}
      {teams?.length === 0 && <Empty>No teams yet.</Empty>}
      {teams?.map((t) => (
        <article className="card" key={t.id}>
          <div className="team-row">
            <span className="avatar">{t.shortName}</span>
            <span className="team-name">{t.name}<small>{t.players.length} players</small></span>
          </div>
          <p className="note">{t.players.map((p) => p.name).join(', ') || 'No players added'}</p>
          <div className="card-actions">
            <button type="button" className="btn small" onClick={() => setEditing(t)}>Edit</button>
            <button type="button" className="btn small danger" onClick={() => remove(t)}>Delete</button>
          </div>
        </article>
      ))}
    </>
  );
}

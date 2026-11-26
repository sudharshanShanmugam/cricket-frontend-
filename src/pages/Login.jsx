import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ErrorNote } from '../components/ui.jsx';
import { useAuth } from '../lib/auth.jsx';

export default function Login() {
  const { isAdmin, login } = useAuth();
  const location = useLocation();
  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (isAdmin) return <Navigate to={location.state?.from || '/admin'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(adminId.trim(), password);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form className="card form login" onSubmit={submit}>
      <img src="/trident-logo.png" alt="itTrident" />
      <h1>Scorer login</h1>
      <p className="muted">Only scorers need to log in. Anyone can watch the scores.</p>
      <label>
        Admin ID
        <input value={adminId} onChange={(e) => setAdminId(e.target.value)} autoComplete="username" autoCapitalize="none" required />
      </label>
      <label>
        Password
        <input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
      </label>
      <label className="check"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show password</label>
      <ErrorNote>{error}</ErrorNote>
      <button className="btn primary block" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}

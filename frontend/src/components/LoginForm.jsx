import { useState } from 'react';
import { login, setToken } from '../api.js';
import { LIBRARY_NAME } from '../constants.js';
import Field from './Field.jsx';
import { BookIcon } from './Icons.jsx';

export default function LoginForm({ onLoggedIn }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setMessage('');
    const errs = {};
    if (!form.email.trim()) errs.email = 'Email is required';
    if (!form.password) errs.password = 'Password is required';
    setErrors(errs);
    if (Object.keys(errs).length) return; // empty fields are flagged before sending
    setBusy(true);
    try {
      const { token } = await login(form.email.trim(), form.password);
      setToken(token);
      onLoggedIn();
    } catch (err) {
      setMessage(err.message); // 401 -> "Email or password is incorrect"
      setBusy(false);
    }
  }

  return (
    <main className="login-wrap">
      <form className="login-card" onSubmit={submit} noValidate>
        <span className="brand-logo login-logo"><BookIcon width={28} height={28} /></span>
        <h1 className="login-title">{LIBRARY_NAME}</h1>
        <p className="muted login-sub">Librarian login</p>
        <Field label="Email" error={errors.email}>
          <input className="input" type="email" autoComplete="username" value={form.email} onChange={set('email')} />
        </Field>
        <Field label="Password" error={errors.password}>
          <input
            className="input"
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={set('password')}
          />
        </Field>
        <p className="form-error" role="alert">
          {message}
        </p>
        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </main>
  );
}

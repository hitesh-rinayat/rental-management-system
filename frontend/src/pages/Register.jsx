import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return setError('Passwords do not match');
    setError('');
    setBusy(true);
    try {
      const { confirm, ...payload } = form;
      const { data } = await API.post('/auth/register', payload);
      login(data);
      navigate('/');
    } catch (err) {
      setError(errMsg(err));
    }
    setBusy(false);
  };

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h2>Create account</h2>
        <p className="muted">You need an account to book a property.</p>

        {error && <p className="alert alert-error">{error}</p>}

        <label>
          Full name
          <input name="name" required value={form.name} onChange={set} />
        </label>
        <label>
          Email
          <input name="email" type="email" required value={form.email} onChange={set} />
        </label>
        <label>
          Phone
          <input name="phone" type="tel"  pattern="^\+?[0-9\s\-]{10}$" value={form.phone}  title="Please enter a valid 10 digit phone number" onChange={set} placeholder="Optional" />
        </label>
        <div className="row-2">
          <label>
            Password
            <input name="password" type="password" minLength={6} required value={form.password} onChange={set} />
          </label>
          <label>
            Confirm
            <input name="confirm" type="password" required value={form.confirm} onChange={set} />
          </label>
        </div>

        <button className="btn btn-block" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
        <p className="auth-switch">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </form>
    </main>
  );
}

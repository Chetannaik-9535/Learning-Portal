import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext.jsx';
import { api } from '../api.js';

export default function Login() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { setUser } = useUser();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Enter your name to continue.');
      return;
    }
    if (!email.trim()) {
      setError('Enter your email to continue.');
      return;
    }
    if (!password.trim()) {
      setError('Enter your password to continue.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { user } = await api.login({ name: name.trim(), email: email.trim(), password: password.trim() });
      setUser(user);
      navigate('/library');
    } catch (err) {
      setError(err.message || 'Could not sign in. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-screen">
      <div className="login-card">
        <span className="login-eyebrow">Learning Hub · Learning Portal</span>
        <h1 className="login-title">Pick up exactly where you left off.</h1>
        <p className="login-sub">
          Watch lessons, drop a bookmark at the moment that matters, and jump straight back to it next time —
          like a ribbon marker in a book, not a scrub bar you have to hunt through.
        </p>
        <form className="login-form" onSubmit={handleSubmit}>
          <div>
            <label className="field-label" htmlFor="name">
              Your name
            </label>
            <input
              id="name"
              className="text-input"
              placeholder="e.g. Ananya Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>
          <div>
            <label className="field-label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              className="text-input"
              type="email"
              placeholder="e.g. ananya@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              className="text-input"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && <p className="login-error">{error}</p>}
          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Signing in…' : 'Enter the portal'}
          </button>
        </form>
        <p className="login-note">
          Enter your name, email, and password to create (or reopen) your student profile so your
          bookmarks and watch progress are saved between visits.
        </p>
      </div>
    </div>
  );
}

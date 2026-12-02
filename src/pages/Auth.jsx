import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api';

export default function Auth({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const nav = useNavigate();
  const { state } = useLocation();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (isLogin) await login(f.email, f.password);
      else await register(f.name, f.email, f.password);
      nav(state?.from || '/', { replace: true });
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth-art" aria-hidden="true"><div className="arch" /></div>
      <form className="form auth-form" onSubmit={submit}>
        <h1>{isLogin ? 'Welcome back' : 'Create your account'}</h1>
        <p className="muted">{isLogin ? 'Log in to check out faster and track your orders.' : 'It takes a minute, and you can track every order.'}</p>
        {!isLogin && <label>Full name<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></label>}
        <label>Email<input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></label>
        <label>Password<input type="password" minLength="6" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required /></label>
        {error && <p className="alert">{error}</p>}
        <button className="btn full" disabled={busy}>{busy ? 'Please wait...' : isLogin ? 'Log in' : 'Create account'}</button>
        <p className="muted center">
          {isLogin ? <>New here? <Link className="text-link" to="/register" state={state}>Create an account</Link></> : <>Already have an account? <Link className="text-link" to="/login" state={state}>Log in</Link></>}
        </p>
      </form>
    </div>
  );
}

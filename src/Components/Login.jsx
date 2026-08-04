import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import AuthLayout from './AuthLayout';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [alert, setAlert] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).toLowerCase());

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert('');
    let valid = true;

    if (!validateEmail(email)) {
      setEmailError('Please enter a valid email address');
      valid = false;
    }
    if (password.length < 4) {
      setPasswordError('Password must be at least 4 characters');
      valid = false;
    }
    if (!valid) return;

    try {
      setLoading(true);
      const res = await api.post('/users/login', { email, password });
      localStorage.setItem('token', res.data.token);
      navigate('/dashboard');
    } catch (error) {
      setAlert(error?.response?.data?.error || 'Unable to log in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2>Welcome back</h2>
      <p className="sub">Log in to manage your clients and invoices.</p>

      {alert && <div className="auth-alert error">{alert}</div>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            type="email"
            className={`input ${emailError ? 'err' : ''}`}
            value={email}
            placeholder="you@company.com"
            onChange={(e) => { setEmail(e.target.value); setEmailError(''); }}
          />
          {emailError && <div className="err-msg">{emailError}</div>}
        </div>

        <div className="field">
          <label htmlFor="login-password">Password</label>
          <div className="pw-wrap">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className={passwordError ? 'err' : ''}
              value={password}
              placeholder="••••••••"
              onChange={(e) => { setPassword(e.target.value); setPasswordError(''); }}
            />
            <button type="button" className="pw-toggle" onClick={() => setShowPassword((s) => !s)}>
              {showPassword ? '🙈' : '👁'}
            </button>
          </div>
          {passwordError && <div className="err-msg">{passwordError}</div>}
        </div>

        <div className="auth-row">
          <label className="remember">
            <input type="checkbox" /> Remember me
          </label>
          <button type="button" className="link-btn" onClick={() => navigate('/forgot')}>
            Forgot password?
          </button>
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <div className="auth-foot">
        Don’t have an account?{' '}
        <button type="button" className="link-btn" onClick={() => navigate('/register')}>
          Sign up free
        </button>
      </div>
    </AuthLayout>
  );
}

export default Login;

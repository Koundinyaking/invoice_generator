import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import AuthLayout from './AuthLayout';

function RegistrationPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmError, setConfirmError] = useState('');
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
    if (password !== confirmPassword) {
      setConfirmError('Passwords do not match');
      valid = false;
    }
    if (!valid) return;

    try {
      setLoading(true);
      const res = await api.post('/users/register', { email, password, confirmPassword });
      // The backend returns a token on register — log the user straight in.
      if (res.data?.token) {
        localStorage.setItem('token', res.data.token);
        navigate('/dashboard');
      } else {
        navigate('/login');
      }
    } catch (error) {
      setAlert(error?.response?.data?.error || 'Unable to create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2>Create your account</h2>
      <p className="sub">Start generating professional invoices for free.</p>

      {alert && <div className="auth-alert error">{alert}</div>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="reg-email">Email address</label>
          <input
            id="reg-email"
            type="email"
            className={`input ${emailError ? 'err' : ''}`}
            value={email}
            placeholder="you@company.com"
            onChange={(e) => { setEmail(e.target.value); setEmailError(''); }}
          />
          {emailError && <div className="err-msg">{emailError}</div>}
        </div>

        <div className="field">
          <label htmlFor="reg-password">Password</label>
          <div className="pw-wrap">
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              className={passwordError ? 'err' : ''}
              value={password}
              placeholder="Create a password"
              onChange={(e) => { setPassword(e.target.value); setPasswordError(''); }}
            />
            <button type="button" className="pw-toggle" onClick={() => setShowPassword((s) => !s)}>
              {showPassword ? '🙈' : '👁'}
            </button>
          </div>
          {passwordError && <div className="err-msg">{passwordError}</div>}
        </div>

        <div className="field">
          <label htmlFor="reg-confirm">Confirm password</label>
          <input
            id="reg-confirm"
            type={showPassword ? 'text' : 'password'}
            className={`input ${confirmError ? 'err' : ''}`}
            value={confirmPassword}
            placeholder="Re-enter your password"
            onChange={(e) => { setConfirmPassword(e.target.value); setConfirmError(''); }}
          />
          {confirmError && <div className="err-msg">{confirmError}</div>}
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <div className="auth-foot">
        Already have an account?{' '}
        <button type="button" className="link-btn" onClick={() => navigate('/login')}>
          Log in
        </button>
      </div>
    </AuthLayout>
  );
}

export default RegistrationPage;

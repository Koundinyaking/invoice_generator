import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import AuthLayout from './AuthLayout';

function Forgot() {
  const [step, setStep] = useState('email'); // 'email' | 'reset'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).toLowerCase());

  const sendOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }
    try {
      setLoading(true);
      const res = await api.get(`/users/get-otp/${encodeURIComponent(email)}`);
      // Email delivery is optional locally — the API returns the OTP so it stays usable offline.
      if (res.data?.otp) setDevOtp(String(res.data.otp));
      setStep('reset');
    } catch (err) {
      setError(err?.response?.data?.error || 'Could not send OTP. Check the email and try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (!otp.trim()) return setError('Enter the OTP you received');
    if (password.length < 4) return setError('Password must be at least 4 characters');
    if (password !== confirmPassword) return setError('Passwords do not match');

    try {
      setLoading(true);
      await api.post('/users/verify-otp-password', { email, password, confirmPassword, otp });
      setSuccess('Password reset successful! Redirecting to login…');
      setTimeout(() => navigate('/login'), 1400);
    } catch (err) {
      setError(err?.response?.data?.error || 'Could not reset password. Check your OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2>Reset your password</h2>
      <p className="sub">
        {step === 'email'
          ? 'Enter your email and we’ll send you a one-time code.'
          : 'Enter the code and choose a new password.'}
      </p>

      {error && <div className="auth-alert error">{error}</div>}
      {success && <div className="auth-alert success">{success}</div>}

      {step === 'email' ? (
        <form onSubmit={sendOtp}>
          <div className="field">
            <label htmlFor="fp-email">Email address</label>
            <input
              id="fp-email"
              type="email"
              className="input"
              value={email}
              placeholder="you@company.com"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Sending…' : 'Send OTP'}
          </button>
        </form>
      ) : (
        <form onSubmit={resetPassword}>
          {devOtp && (
            <div className="otp-note">
              📩 Your one-time code is <strong>{devOtp}</strong>
              <br />(email sending is off in local mode)
            </div>
          )}
          <div className="field">
            <label htmlFor="fp-otp">One-time code</label>
            <input
              id="fp-otp"
              className="input"
              value={otp}
              placeholder="Enter the 6-digit code"
              onChange={(e) => setOtp(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="fp-pass">New password</label>
            <input
              id="fp-pass"
              type="password"
              className="input"
              value={password}
              placeholder="New password"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="fp-confirm">Confirm new password</label>
            <input
              id="fp-confirm"
              type="password"
              className="input"
              value={confirmPassword}
              placeholder="Confirm new password"
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Resetting…' : 'Reset password'}
          </button>
        </form>
      )}

      <div className="auth-foot">
        Remembered it?{' '}
        <button type="button" className="link-btn" onClick={() => navigate('/login')}>
          Back to login
        </button>
      </div>
    </AuthLayout>
  );
}

export default Forgot;

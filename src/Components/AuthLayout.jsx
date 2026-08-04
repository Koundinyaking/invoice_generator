import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/auth.css';

const AuthLayout = ({ children }) => {
  const navigate = useNavigate();
  return (
    <div className="auth-wrap">
      <div className="auth-brand">
        <div className="auth-logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          <span className="mark">🧾</span>
          InvoiceLand
        </div>

        <div className="auth-hero">
          <h1>Invoicing made effortless.</h1>
          <p>
            Create polished, professional invoices in seconds, manage your
            clients, and get paid faster — all from one clean dashboard.
          </p>
        </div>

        <div className="auth-points">
          <div className="point"><span className="tick">✓</span> Unlimited invoices & instant PDF export</div>
          <div className="point"><span className="tick">✓</span> Client management with GST support</div>
          <div className="point"><span className="tick">✓</span> Upload your own payment QR / scanner</div>
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-card">{children}</div>
      </div>
    </div>
  );
};

export default AuthLayout;

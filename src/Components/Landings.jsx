import React from 'react';
import { useNavigate } from 'react-router-dom';
import { isAuthed } from '../api/client';
import './Landings.css';

const Landings = () => {
  const navigate = useNavigate();
  const start = () => navigate(isAuthed() ? '/dashboard' : '/register');

  const features = [
    { icon: '⚡', title: 'Instant PDF invoices', desc: 'Fill in the details and download a clean, print-ready PDF in one click.' },
    { icon: '👥', title: 'Client management', desc: 'Save clients with company, GSTIN and contact details and reuse them anytime.' },
    { icon: '📱', title: 'Your payment QR', desc: 'Upload your own UPI / payment scanner image straight onto the invoice.' },
    { icon: '🧮', title: 'Auto totals & GST', desc: 'Line items, savings and GST are calculated for you as you type.' },
    { icon: '🔒', title: 'Secure accounts', desc: 'JWT-based auth keeps each account’s clients and invoices private.' },
    { icon: '📊', title: 'Simple dashboard', desc: 'Track recent invoices and search across everything from one place.' },
  ];

  const steps = [
    { title: 'Add your client', desc: 'Create a client once with their company and billing details.' },
    { title: 'Build the invoice', desc: 'Add line items, taxes and your payment QR — see totals live.' },
    { title: 'Download & share', desc: 'Export a professional PDF and send it to get paid faster.' },
  ];

  return (
    <div className="lp">
      <nav className="lp-nav">
        <div className="lp-brand"><span className="mark">🧾</span> InvoiceLand</div>
        <div className="lp-nav-links">
          <button type="button" onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>Features</button>
          <button type="button" onClick={() => document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' })}>How it works</button>
          <button type="button" onClick={() => document.getElementById('cta')?.scrollIntoView({ behavior: 'smooth' })}>Get started</button>
        </div>
        <div className="lp-nav-actions">
          <button className="btn btn-ghost" onClick={() => navigate('/login')}>Log in</button>
          <button className="btn btn-primary" onClick={() => navigate('/register')}>Sign up free</button>
        </div>
      </nav>

      <header className="lp-hero">
        <div className="lp-badge">✨ Free online invoice generator</div>
        <h1>Create <span className="grad">professional invoices</span><br />in seconds.</h1>
        <p>
          InvoiceLand helps you bill clients, calculate GST automatically and
          download beautiful PDF invoices — no spreadsheets, no hassle.
        </p>
        <div className="lp-hero-cta">
          <button className="btn btn-primary" onClick={start}>Create your first invoice</button>
          <button className="btn btn-ghost" onClick={() => navigate('/login')}>Log in</button>
        </div>
        <div className="lp-hero-note">No credit card required · Unlimited invoices</div>

        <div className="lp-preview">
          <div className="lp-preview-bar"><span></span><span></span><span></span></div>
          <div className="lp-preview-body">
            <div>
              <h3>TAX INVOICE</h3>
              <div className="lp-skeleton md"></div>
              <div className="lp-skeleton sm"></div>
              <div className="lp-skeleton"></div>
              <div className="lp-skeleton md"></div>
              <div className="lp-skeleton sm"></div>
              <div className="lp-skeleton"></div>
            </div>
            <div className="lp-total">
              <div className="muted" style={{ fontSize: 13 }}>Total amount (incl. GST)</div>
              <div className="amount">₹ 24,780</div>
              <div className="lp-skeleton md"></div>
              <div className="lp-skeleton sm"></div>
            </div>
          </div>
        </div>
      </header>

      <section className="lp-section" id="features">
        <div className="lp-section-head">
          <div className="lp-eyebrow">Features</div>
          <h2>Everything you need to bill clients</h2>
          <p>A focused set of tools that turn a tedious task into a 60-second job.</p>
        </div>
        <div className="lp-grid">
          {features.map((f) => (
            <div className="lp-card" key={f.title}>
              <div className="ico">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-section alt" id="how">
        <div className="lp-section-head">
          <div className="lp-eyebrow">How it works</div>
          <h2>Three steps to get paid</h2>
          <p>From a blank page to a polished invoice, effortlessly.</p>
        </div>
        <div className="lp-steps">
          {steps.map((s, i) => (
            <div className="lp-step" key={s.title}>
              <div className="num">{i + 1}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-stats">
          <div className="lp-stat"><div className="n">28k+</div><div className="l">Invoices created</div></div>
          <div className="lp-stat"><div className="n">60s</div><div className="l">Average time to bill</div></div>
          <div className="lp-stat"><div className="n">100%</div><div className="l">Free to use</div></div>
        </div>
      </section>

      <section className="lp-cta" id="cta">
        <h2>Ready to send your first invoice?</h2>
        <p>Join thousands of businesses billing smarter with InvoiceLand.</p>
        <button className="btn btn-ghost" onClick={start}>Get started for free</button>
      </section>

      <footer className="lp-footer">
        <div className="lp-brand"><span className="mark">🧾</span> InvoiceLand</div>
        <div>© {new Date().getFullYear()} InvoiceLand. All rights reserved.</div>
      </footer>
    </div>
  );
};

export default Landings;

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaLock, FaEnvelope, FaRocket } from 'react-icons/fa';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email || !password) {
      setErrorMsg('Please fill in all fields.');
      return;
    }

    const res = await login(email, password);
    if (res.success) {
      // Re-fetch token and redirect to appropriate panel
      const token = localStorage.getItem('aivc_token');
      // Set short timeout to let state synchronize
      setTimeout(() => {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        // We can fetch from direct storage to route safely
        // But the context contains user info, let's look at user's role:
        // Since user state is updated in context, let's fetch role directly:
        fetch('http://localhost:5000/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` }
        })
          .then(r => r.json())
          .then(data => {
            if (data.success) {
              const role = data.data.role;
              if (role === 'founder') navigate('/dashboard');
              else if (role === 'investor') navigate('/investor');
              else if (role === 'admin') navigate('/admin');
            } else {
              navigate('/');
            }
          })
          .catch(() => navigate('/'));
      }, 300);
    } else {
      setErrorMsg(res.error);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      position: 'relative'
    }}>
      <div style={{
        position: 'absolute',
        width: '300px',
        height: '300px',
        background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, rgba(0,0,0,0) 70%)',
        top: '20%',
        left: '20%',
        zIndex: -1,
        filter: 'blur(40px)'
      }} />
      <div style={{
        position: 'absolute',
        width: '300px',
        height: '300px',
        background: 'radial-gradient(circle, rgba(6, 182, 212, 0.15) 0%, rgba(0,0,0,0) 70%)',
        bottom: '20%',
        right: '20%',
        zIndex: -1,
        filter: 'blur(40px)'
      }} />

      <div className="glass-card fade-in" style={{ width: '100%', maxWidth: '440px', padding: '40px 30px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <FaRocket style={{ color: 'var(--secondary)', fontSize: '1.8rem' }} />
            <h2 style={{ fontSize: '1.8rem' }}>InnoFund <span style={{ color: 'var(--primary)' }}>AI</span></h2>
          </div>
          <p style={{ color: 'var(--text-muted)' }}>Welcome back. Sign in to your workspace.</p>
        </div>

        {errorMsg && (
          <div className="badge badge-danger" style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-sm)', marginBottom: '20px', textTransform: 'none', display: 'block', textAlign: 'center' }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label"><FaEnvelope /> Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label"><FaLock /> Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
            />
            <div style={{ textAlign: 'right', marginTop: '4px' }}>
              <Link to="/forgot-password" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }} onMouseEnter={(e) => e.target.style.color = 'var(--primary)'} onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}>
                Forgot password?
              </Link>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '10px', height: '48px' }}
            disabled={loading}
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Don't have an account? <Link to="/register" style={{ fontWeight: 600, color: 'var(--primary)' }}>Create an account</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
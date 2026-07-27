import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaEnvelope, FaLock, FaRocket } from 'react-icons/fa';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('founder');
  const [errorMsg, setErrorMsg] = useState('');
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name || !email || !password) {
      setErrorMsg('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    const res = await register(name, email, password, role);
    if (res.success) {
      if (role === 'founder') navigate('/dashboard');
      else if (role === 'investor') navigate('/investor');
      else if (role === 'admin') navigate('/admin');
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
      {/* Background radial glows */}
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

      <div className="glass-card fade-in" style={{ width: '100%', maxWidth: '480px', padding: '40px 30px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <FaRocket style={{ color: 'var(--secondary)', fontSize: '1.8rem' }} />
            <h2 style={{ fontSize: '1.8rem' }}>InnoFund <span style={{ color: 'var(--primary)' }}>AI</span></h2>
          </div>
          <p style={{ color: 'var(--text-muted)' }}>Create your account and unleash AI evaluation.</p>
        </div>

        {errorMsg && (
          <div className="badge badge-danger" style={{ width: '100%', padding: '10px', borderRadius: 'var(--radius-sm)', marginBottom: '20px', textTransform: 'none', display: 'block', textAlign: 'center' }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label"><FaUser /> Full Name</label>
            <input
              type="text"
              className="form-input"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label"><FaEnvelope /> Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label"><FaLock /> Password (min 6 chars)</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Select Platform Role</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '4px' }}>
              <button
                type="button"
                className={`btn ${role === 'founder' ? 'btn-primary' : 'btn-outline'}`}
                style={{ padding: '10px', fontSize: '0.85rem' }}
                onClick={() => setRole('founder')}
                disabled={loading}
              >
                🚀 Founder / Innovator
              </button>
              <button
                type="button"
                className={`btn ${role === 'investor' ? 'btn-secondary' : 'btn-outline'}`}
                style={{ padding: '10px', fontSize: '0.85rem' }}
                onClick={() => setRole('investor')}
                disabled={loading}
              >
                💼 Investor / VC
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '16px', height: '48px' }}
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Already have an account? <Link to="/login" style={{ fontWeight: 600, color: 'var(--primary)' }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
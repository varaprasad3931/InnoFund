import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaRocket, FaSignOutAlt, FaUser } from 'react-icons/fa';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="glass-card" style={{
      borderRadius: '0 0 var(--radius-lg) var(--radius-lg)',
      padding: '16px 40px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderTop: 'none',
      borderLeft: 'none',
      borderRight: 'none',
      position: 'sticky',
      top: 0,
      zIndex: 90,
      background: 'rgba(9, 11, 23, 0.85)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <FaRocket style={{ color: 'var(--secondary)', fontSize: '1.6rem' }} />
        <Link to="/" style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-title)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          InnoFund <span style={{ color: 'var(--primary)', fontSize: '0.8rem', padding: '2px 8px', background: 'rgba(139, 92, 246, 0.15)', borderRadius: '99px', border: '1px solid rgba(139, 92, 246, 0.3)' }}>AI</span>
        </Link>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        {user ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
              <FaUser style={{ color: 'var(--primary)', fontSize: '0.9rem' }} />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user.name}</span>
              <span className={`badge ${user.role === 'founder' ? 'badge-primary' : user.role === 'investor' ? 'badge-secondary' : 'badge-success'}`} style={{ fontSize: '0.65rem', padding: '1px 6px' }}>
                {user.role}
              </span>
            </div>
            
            {user.role === 'founder' && (
              <>
                <Link to="/dashboard" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)' }}>Dashboard</Link>
                <Link to="/startup-profile" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)' }}>Profile</Link>
              </>
            )}
            
            {user.role === 'investor' && (
              <Link to="/investor" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)' }}>Pipeline</Link>
            )}

            {user.role === 'admin' && (
              <Link to="/admin" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)' }}>Admin</Link>
            )}

            <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              <FaSignOutAlt /> Log Out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)' }}>Sign In</Link>
            <Link to="/register" className="btn btn-primary" style={{ padding: '8px 18px', fontSize: '0.85rem' }}>Get Started</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;

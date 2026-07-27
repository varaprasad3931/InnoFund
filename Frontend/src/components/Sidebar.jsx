import React from 'react';
import { NavLink } from 'react-router-dom';
import { FaChartBar, FaFileAlt, FaBrain, FaBuilding, FaSearch, FaSlidersH, FaSignOutAlt, FaRocket } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

function Sidebar() {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <aside className="dashboard-sidebar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '40px' }}>
        <FaRocket style={{ color: 'var(--secondary)', fontSize: '1.8rem' }} />
        <div>
          <h2 style={{ fontSize: '1.2rem', lineHeight: 1 }}>InnoFund</h2>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Funding Intelligence</span>
        </div>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
        {user.role === 'founder' && (
          <>
            <NavLink 
              to="/dashboard" 
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: 'var(--radius-sm)',
                color: isActive ? '#fff' : 'var(--text-muted)',
                background: isActive ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
                border: isActive ? '1px solid rgba(139, 92, 246, 0.3)' : '1px solid transparent',
                fontWeight: 600
              })}
            >
              <FaChartBar /> Dashboard
            </NavLink>

            <NavLink 
              to="/startup-profile" 
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: 'var(--radius-sm)',
                color: isActive ? '#fff' : 'var(--text-muted)',
                background: isActive ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
                border: isActive ? '1px solid rgba(139, 92, 246, 0.3)' : '1px solid transparent',
                fontWeight: 600
              })}
            >
              <FaBuilding /> Startup Profile
            </NavLink>

            <NavLink 
              to="/interview" 
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: 'var(--radius-sm)',
                color: isActive ? '#fff' : 'var(--text-muted)',
                background: isActive ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
                border: isActive ? '1px solid rgba(139, 92, 246, 0.3)' : '1px solid transparent',
                fontWeight: 600
              })}
            >
              <FaBrain /> VC Interview AI
            </NavLink>

            <NavLink 
              to="/report" 
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: 'var(--radius-sm)',
                color: isActive ? '#fff' : 'var(--text-muted)',
                background: isActive ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
                border: isActive ? '1px solid rgba(139, 92, 246, 0.3)' : '1px solid transparent',
                fontWeight: 600
              })}
            >
              <FaFileAlt /> Readiness Report
            </NavLink>
          </>
        )}

        {user.role === 'investor' && (
          <NavLink 
            to="/investor" 
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              color: isActive ? '#fff' : 'var(--text-muted)',
              background: isActive ? 'rgba(6, 182, 212, 0.15)' : 'transparent',
              border: isActive ? '1px solid rgba(6, 182, 212, 0.3)' : '1px solid transparent',
              fontWeight: 600
            })}
          >
            <FaSearch /> VC Pipeline
          </NavLink>
        )}

        {user.role === 'admin' && (
          <NavLink 
            to="/admin" 
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              color: isActive ? '#fff' : 'var(--text-muted)',
              background: isActive ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
              border: isActive ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid transparent',
              fontWeight: 600
            })}
          >
            <FaSlidersH /> Admin Management
          </NavLink>
        )}
      </nav>

      <button 
        onClick={logout} 
        className="btn btn-outline" 
        style={{ 
          marginTop: 'auto', 
          justifyContent: 'flex-start',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          color: '#fca5a5'
        }}
      >
        <FaSignOutAlt /> Log Out
      </button>
    </aside>
  );
}

export default Sidebar;

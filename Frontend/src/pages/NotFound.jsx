import React from 'react';
import { Link } from 'react-router-dom';
import { FaExclamationTriangle } from 'react-icons/fa';

function NotFound() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      textAlign: 'center'
    }}>
      <div className="glass-card" style={{ maxWidth: '450px', padding: '40px' }}>
        <FaExclamationTriangle style={{ fontSize: '3rem', color: 'var(--warning)', marginBottom: '20px' }} />
        <h1 style={{ fontSize: '2rem', marginBottom: '10px' }}>404 - Page Not Found</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
          The page you are trying to access does not exist or has been moved to a different workspace.
        </p>
        <Link to="/" className="btn btn-primary" style={{ padding: '10px 24px' }}>
          Return Home
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { FaBrain, FaChartLine, FaRobot, FaSearchDollar, FaShieldAlt, FaRocket } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

function Home() {
  const { user } = useAuth();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      
      {/* Hero Section */}
      <section style={{
        padding: '100px 40px 80px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        position: 'relative',
        zIndex: 1,
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        {/* Glow behind hero */}
        <div style={{
          position: 'absolute',
          top: '10%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '500px',
          height: '500px',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, rgba(6, 182, 212, 0.05) 50%, rgba(0,0,0,0) 100%)',
          filter: 'blur(60px)',
          zIndex: -1
        }} />

        <div className="badge badge-primary" style={{ marginBottom: '24px', fontSize: '0.8rem', padding: '6px 16px' }}>
          ✨ The Fintech + AI Innovation Platform
        </div>
        
        <h1 style={{
          fontSize: '4rem',
          lineHeight: '1.1',
          marginBottom: '20px',
          background: 'linear-gradient(to right, #fff, #c084fc, #22d3ee)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          maxWidth: '900px'
        }}>
          AI-Powered Startup & Innovation Funding Intelligence Platform
        </h1>

        <p style={{
          color: 'var(--text-muted)',
          fontSize: '1.25rem',
          maxWidth: '700px',
          marginBottom: '40px',
          fontFamily: 'var(--font-body)'
        }}>
          Evaluate startup ideas, practice live VC interviews with intelligent simulated investors, and match directly with matched Venture Capitalists, grants, and incubators.
        </p>

        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
          {user ? (
            <Link to={user.role === 'founder' ? '/dashboard' : user.role === 'investor' ? '/investor' : '/admin'} className="btn btn-primary animate-pulse-glow" style={{ padding: '14px 32px', fontSize: '1rem' }}>
              <FaRocket /> Enter Workspace
            </Link>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
                Start Free Trial
              </Link>
              <Link to="/login" className="btn btn-outline" style={{ padding: '14px 32px', fontSize: '1rem' }}>
                Learn More
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Stats Counter Section */}
      <section style={{
        background: 'rgba(9, 11, 23, 0.5)',
        borderTop: '1px solid var(--border-color)',
        borderBottom: '1px solid var(--border-color)',
        padding: '40px 20px',
        width: '100%'
      }}>
        <div style={{
          maxWidth: '1000px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '40px',
          textAlign: 'center'
        }}>
          <div>
            <h3 style={{ fontSize: '2.5rem', color: 'var(--primary)' }}>$124M+</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Secured by Startups</p>
          </div>
          <div>
            <h3 style={{ fontSize: '2.5rem', color: 'var(--secondary)' }}>14,200+</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>AI Evaluations Run</p>
          </div>
          <div>
            <h3 style={{ fontSize: '2.5rem', color: 'var(--success)' }}>420+</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Vetted VC & Angel Networks</p>
          </div>
          <div>
            <h3 style={{ fontSize: '2.5rem', color: '#fff' }}>94.2%</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Evaluation Accuracy Rate</p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section style={{
        padding: '80px 40px',
        maxWidth: '1200px',
        margin: '0 auto',
        width: '100%'
      }}>
        <h2 style={{
          textAlign: 'center',
          fontSize: '2.5rem',
          marginBottom: '50px'
        }}>
          Automating the Path from Idea to Investment
        </h2>

        <div className="landing-grid">
          <div className="glass-card">
            <FaRobot style={{ color: 'var(--primary)', fontSize: '2rem', marginBottom: '16px' }} />
            <h3 style={{ marginBottom: '12px' }}>AI Idea Evaluation</h3>
            <p style={{ color: 'var(--text-muted)' }}>
              Submit your project details and receive an immediate multi-factor evaluation scoring your idea, assessing market viability, risk profiles, and business models.
            </p>
          </div>

          <div className="glass-card">
            <FaBrain style={{ color: 'var(--secondary)', fontSize: '2rem', marginBottom: '16px' }} />
            <h3 style={{ marginBottom: '12px' }}>VC Interview Simulator</h3>
            <p style={{ color: 'var(--text-muted)' }}>
              Engage in an interactive mock pitch session with "Vance", our AI venture partner. Answer tough, context-specific questions and refine your presentation with instant feedback.
            </p>
          </div>

          <div className="glass-card">
            <FaChartLine style={{ color: 'var(--success)', fontSize: '2rem', marginBottom: '16px' }} />
            <h3 style={{ marginBottom: '12px' }}>Readiness Score</h3>
            <p style={{ color: 'var(--text-muted)' }}>
              Quantify your innovation, scalability, viability, financial readiness, and market potential through interactive, high-fidelity analytical reporting.
            </p>
          </div>

          <div className="glass-card">
            <FaSearchDollar style={{ color: 'var(--warning)', fontSize: '2rem', marginBottom: '16px' }} />
            <h3 style={{ marginBottom: '12px' }}>Intelligent Matching</h3>
            <p style={{ color: 'var(--text-muted)' }}>
              Our proprietary algorithmic matching connects you to tailored opportunities based on your stage, industry sector, and funding needs, cutting down manual search.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        marginTop: 'auto',
        borderTop: '1px solid var(--border-color)',
        padding: '30px 20px',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '0.85rem'
      }}>
        © 2026 InnoFund AI VC Interview & Investment Readiness Platform. All rights reserved.
      </footer>
    </div>
  );
}

export default Home;
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { getMyStartup } from '../services/startupService';
import { getMyEvaluation } from '../services/evaluationService';
import { FaFileAlt, FaChevronLeft, FaPrint, FaCheckCircle, FaExclamationTriangle, FaShieldAlt, FaLightbulb, FaArrowRight, FaBrain, FaBuilding } from 'react-icons/fa';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function Report() {
  const [startup, setStartup] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const startupRes = await getMyStartup();
        if (startupRes.success && startupRes.data) {
          setStartup(startupRes.data);
          
          try {
            const evalRes = await getMyEvaluation();
            if (evalRes.success && evalRes.data) {
              setEvaluation(evalRes.data);
            }
          } catch (e) {
            console.log('No evaluation found.');
          }
        }
      } catch (err) {
        console.log('Error fetching startup profile for report.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <Sidebar />
        <main className="dashboard-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="animate-pulse-glow" style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Generating Readiness Analysis...</div>
        </main>
      </div>
    );
  }

  // Bar chart formatting
  const chartData = evaluation && evaluation.scores ? [
    { name: 'Innovation', Score: evaluation.scores.innovation, fill: '#8b5cf6' },
    { name: 'Scalability', Score: evaluation.scores.scalability, fill: '#06b6d4' },
    { name: 'Viability', Score: evaluation.scores.viability, fill: '#10b981' },
    { name: 'Finances', Score: evaluation.scores.financialReady, fill: '#fbbf24' },
    { name: 'Market Fit', Score: evaluation.scores.marketPotential, fill: '#f43f5e' }
  ] : [];

  return (
    <div className="dashboard-container">
      {/* Sidebar hidden in standard print view via CSS */}
      <style>{`
        @media print {
          .dashboard-sidebar, .btn-outline, .btn-primary, nav, button {
            display: none !important;
          }
          .dashboard-content {
            margin-left: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            background: #fff !important;
            color: #000 !important;
          }
          .glass-card {
            background: #fff !important;
            border: 1px solid #ddd !important;
            box-shadow: none !important;
            color: #000 !important;
            margin-bottom: 20px !important;
            page-break-inside: avoid;
          }
          h1, h2, h3, h4, p, span, td, th {
            color: #000 !important;
          }
        }
      `}</style>
      
      <Sidebar />

      <main className="dashboard-content fade-in">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <button onClick={() => navigate('/dashboard')} className="btn btn-outline" style={{ padding: '8px 12px' }}>
              <FaChevronLeft /> Dashboard
            </button>
            <div>
              <h1 style={{ fontSize: '2rem' }}>Readiness Evaluation Report</h1>
              <p style={{ color: 'var(--text-muted)' }}>Deep AI assessment report of your business model and pitching capability.</p>
            </div>
          </div>
          {evaluation && (
            <button onClick={handlePrint} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FaPrint /> Export PDF / Print
            </button>
          )}
        </div>

        {!startup ? (
          <div className="glass-card" style={{ textAlign: 'center', padding: '50px' }}>
            <h2>Create Profile First</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>You must create a startup profile before you can access reports.</p>
            <button onClick={() => navigate('/startup-profile')} className="btn btn-primary">Setup Profile</button>
          </div>
        ) : !evaluation ? (
          <div className="glass-card" style={{ textAlign: 'center', padding: '50px' }}>
            <h2>No Evaluation Run</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>Run your initial AI evaluation to generate this analytical report.</p>
            <button onClick={() => navigate('/dashboard')} className="btn btn-primary">Evaluate Startup</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            
            {/* Metadata Header Block */}
            <div className="glass-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>STARTUP CO</span>
                <h4 style={{ fontSize: '1.2rem', color: 'var(--secondary)' }}>{startup.companyName}</h4>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>INDUSTRY</span>
                <h4 style={{ fontSize: '1.2rem' }}>{startup.industry}</h4>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>STAGE</span>
                <h4 style={{ fontSize: '1.2rem' }}>{startup.stage}</h4>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>FUNDING REQUEST</span>
                <h4 style={{ fontSize: '1.2rem' }}>${startup.fundingNeeded.toLocaleString()}</h4>
              </div>
            </div>

            {/* Score & Chart Breakdown */}
            <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '30px', flexWrap: 'wrap' }}>
              
              {/* Score card */}
              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                <h3 style={{ fontSize: '1rem', color: 'var(--text-muted)', marginBottom: '15px' }}>READINESS SCORE</h3>
                <div style={{
                  width: '150px',
                  height: '150px',
                  borderRadius: '50%',
                  border: `6px solid ${evaluation.scores.overall >= 80 ? 'var(--success)' : 'var(--secondary)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: `0 0 15px ${evaluation.scores.overall >= 80 ? 'var(--success-glow)' : 'var(--secondary-glow)'}`,
                  marginBottom: '15px'
                }}>
                  <span style={{ fontSize: '3rem', fontWeight: 800 }}>{evaluation.scores.overall}%</span>
                </div>
                <span className={`badge ${evaluation.scores.overall >= 80 ? 'badge-success' : 'badge-secondary'}`}>
                  {evaluation.scores.overall >= 80 ? 'Investment Grade' : 'Incubation Stage'}
                </span>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '10px' }}>Calculated by multi-agent criteria.</p>
              </div>

              {/* Bar Chart */}
              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '15px' }}>Score Breakdown</h3>
                <div style={{ flex: 1, minHeight: '200px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} />
                      <YAxis domain={[0, 100]} stroke="var(--text-muted)" fontSize={11} />
                      <Tooltip 
                        contentStyle={{ background: 'var(--bg-dark)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}
                        labelStyle={{ color: '#fff' }}
                      />
                      <Bar dataKey="Score" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* SWOT-like Breakdown */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', flexWrap: 'wrap' }}>
              
              {/* Strengths */}
              <div className="glass-card">
                <h3 style={{ fontSize: '1.2rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <FaCheckCircle /> Startup Strengths
                </h3>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingLeft: '20px' }}>
                  {evaluation.strengths && evaluation.strengths.map((str, i) => (
                    <li key={i} style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{str}</li>
                  ))}
                </ul>
              </div>

              {/* Weaknesses */}
              <div className="glass-card">
                <h3 style={{ fontSize: '1.2rem', color: 'var(--warning)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <FaExclamationTriangle /> Critical Weaknesses
                </h3>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingLeft: '20px' }}>
                  {evaluation.weaknesses && evaluation.weaknesses.map((weak, i) => (
                    <li key={i} style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{weak}</li>
                  ))}
                </ul>
              </div>

              {/* Risks */}
              <div className="glass-card">
                <h3 style={{ fontSize: '1.2rem', color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <FaShieldAlt /> Systemic Risks
                </h3>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingLeft: '20px' }}>
                  {evaluation.risks && evaluation.risks.map((risk, i) => (
                    <li key={i} style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{risk}</li>
                  ))}
                </ul>
              </div>

              {/* Recommendations */}
              <div className="glass-card">
                <h3 style={{ fontSize: '1.2rem', color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <FaLightbulb /> Actionable Recommendations
                </h3>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingLeft: '20px' }}>
                  {evaluation.recommendations && evaluation.recommendations.map((rec, i) => (
                    <li key={i} style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* VC Interview transcript */}
            {evaluation.interviewTranscript && evaluation.interviewTranscript.length > 0 && (
              <div className="glass-card">
                <h3 style={{ fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
                  <FaBrain /> VC Partner Interview Transcript
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {evaluation.interviewTranscript.map((turn, i) => (
                    <div key={i} className="glass-panel" style={{ background: 'rgba(255,255,255,0.01)' }}>
                      <p style={{ fontSize: '0.9rem', color: 'var(--secondary)', fontWeight: 600, marginBottom: '6px' }}>Inquiry {i + 1}: {turn.question}</p>
                      
                      <div style={{
                        padding: '10px 14px',
                        background: 'rgba(139, 92, 246, 0.04)',
                        borderLeft: '3px solid var(--primary)',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.9rem',
                        marginBottom: '10px',
                        color: 'var(--text-main)'
                      }}>
                        <strong>Answer:</strong> {turn.answer || 'Not answered.'}
                      </div>

                      {turn.feedback && (
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          <span style={{ color: 'var(--success)', fontWeight: 600 }}>Critique (Score: {turn.score}/100):</span> {turn.feedback}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}
      </main>
    </div>
  );
}

export default Report;
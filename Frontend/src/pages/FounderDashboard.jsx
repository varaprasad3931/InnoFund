import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { getMyStartup } from '../services/startupService';
import { getMyEvaluation, runInitialEvaluation } from '../services/evaluationService';
import { getMyMatches, updateMatchStatus } from '../services/opportunityService';
import { FaBuilding, FaBrain, FaFileAlt, FaHandHoldingUsd, FaArrowRight, FaCheckCircle, FaHourglassHalf, FaExternalLinkAlt } from 'react-icons/fa';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

function FounderDashboard() {
  const [startup, setStartup] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const navigate = useNavigate();

  const loadData = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      
      // 1. Get Startup Profile
      const startupRes = await getMyStartup();
      if (startupRes.success && startupRes.data) {
        setStartup(startupRes.data);
        
        // 2. Get Evaluation report
        try {
          const evalRes = await getMyEvaluation();
          if (evalRes.success && evalRes.data) {
            setEvaluation(evalRes.data);
          }
        } catch (e) {
          // No evaluation generated yet, ignore and let UI display action
          setEvaluation(null);
        }

        // 3. Get Opportunities matches
        try {
          const matchRes = await getMyMatches();
          if (matchRes.success && matchRes.data) {
            setMatches(matchRes.data);
          }
        } catch (e) {
          setMatches([]);
        }
      }
    } catch (err) {
      console.log('Error loading dashboard data. Might not have startup profile.');
      setStartup(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const triggerEvaluation = async () => {
    try {
      setEvaluating(true);
      setErrorMsg('');
      const res = await runInitialEvaluation();
      if (res.success) {
        setEvaluation(res.data);
        // Refresh matches
        const matchRes = await getMyMatches();
        if (matchRes.success) setMatches(matchRes.data);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error generating AI evaluation. Please try again.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleApply = async (matchId) => {
    try {
      const res = await updateMatchStatus(matchId, 'Applied');
      if (res.success) {
        setMatches(prev => prev.map(m => m._id === matchId ? { ...m, status: 'Applied' } : m));
      }
    } catch (err) {
      console.error('Error applying to opportunity:', err.message);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <Sidebar />
        <main className="dashboard-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="animate-pulse-glow" style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Loading Workspace Details...</div>
        </main>
      </div>
    );
  }

  // Radar Chart data formatting
  const chartData = evaluation && evaluation.scores ? [
    { name: 'Innovation', score: evaluation.scores.innovation },
    { name: 'Scalability', score: evaluation.scores.scalability },
    { name: 'Viability', score: evaluation.scores.viability },
    { name: 'Financial Ready', score: evaluation.scores.financialReady },
    { name: 'Market Potential', score: evaluation.scores.marketPotential }
  ] : [];

  return (
    <div className="dashboard-container">
      <Sidebar />
      
      <main className="dashboard-content fade-in">
        {/* Welcome Section */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
          <div>
            <h1 style={{ fontSize: '2.2rem' }}>Founder Workspace</h1>
            <p style={{ color: 'var(--text-muted)' }}>Welcome back. Manage your startup profile and investment metrics.</p>
          </div>
          {startup && (
            <Link to="/startup-profile" className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FaBuilding /> Edit Profile
            </Link>
          )}
        </div>

        {errorMsg && (
          <div className="badge badge-danger" style={{ display: 'block', width: '100%', padding: '12px', textTransform: 'none', marginBottom: '20px', textAlign: 'left' }}>
            {errorMsg}
          </div>
        )}

        {/* STEP 1: If No Startup Profile Created */}
        {!startup ? (
          <div className="glass-card" style={{ textAlign: 'center', padding: '60px 40px', marginTop: '20px' }}>
            <FaBuilding style={{ fontSize: '3.5rem', color: 'var(--primary)', marginBottom: '20px' }} />
            <h2 style={{ marginBottom: '15px' }}>Set Up Your Startup Profile</h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto 30px' }}>
              To trigger our AI evaluation engine, VC interview simulator, and funding matching tool, we first need basic information about your company, industry, stage, and capital requirements.
            </p>
            <Link to="/startup-profile" className="btn btn-primary" style={{ padding: '14px 30px' }}>
              Create Startup Profile <FaArrowRight />
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            
            {/* Startup Status Pipeline Overview */}
            <div className="glass-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
              <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                <FaCheckCircle style={{ color: 'var(--success)', fontSize: '2rem' }} />
                <div>
                  <h4 style={{ fontSize: '1rem' }}>1. Company Profile</h4>
                  <span style={{ fontSize: '0.8rem', color: 'var(--success)' }}>Complete ({startup.companyName})</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                {evaluation ? (
                  <FaCheckCircle style={{ color: 'var(--success)', fontSize: '2rem' }} />
                ) : (
                  <FaHourglassHalf style={{ color: 'var(--warning)', fontSize: '1.8rem' }} />
                )}
                <div>
                  <h4 style={{ fontSize: '1rem' }}>2. AI Idea Evaluation</h4>
                  <span style={{ fontSize: '0.8rem', color: evaluation ? 'var(--success)' : 'var(--warning)' }}>
                    {evaluation ? 'Analyzed' : 'Action Required'}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                {evaluation && evaluation.interviewCompleted ? (
                  <FaCheckCircle style={{ color: 'var(--success)', fontSize: '2rem' }} />
                ) : (
                  <FaHourglassHalf style={{ color: 'var(--warning)', fontSize: '1.8rem' }} />
                )}
                <div>
                  <h4 style={{ fontSize: '1rem' }}>3. VC Interview Simulation</h4>
                  <span style={{ fontSize: '0.8rem', color: evaluation && evaluation.interviewCompleted ? 'var(--success)' : 'var(--warning)' }}>
                    {evaluation && evaluation.interviewCompleted ? 'Completed' : 'Pending'}
                  </span>
                </div>
              </div>
            </div>

            {/* STEP 2: Profile complete but NO Evaluation run yet */}
            {!evaluation ? (
              <div className="glass-card" style={{ textAlign: 'center', padding: '50px 30px' }}>
                <FaBrain style={{ fontSize: '3rem', color: 'var(--secondary)', marginBottom: '16px' }} />
                <h2 style={{ marginBottom: '10px' }}>Run AI Startup Assessment</h2>
                <p style={{ color: 'var(--text-muted)', maxWidth: '550px', margin: '0 auto 24px' }}>
                  Analyze your idea with artificial intelligence. We will calculate scores across core metrics, map startup strengths/risks, and match opportunities.
                </p>
                <button 
                  onClick={triggerEvaluation} 
                  className="btn btn-secondary animate-pulse-glow" 
                  disabled={evaluating}
                  style={{ padding: '14px 30px' }}
                >
                  {evaluating ? 'Analyzing Proposal...' : 'Run AI Evaluation'}
                </button>
              </div>
            ) : (
              /* DASHBOARD CONTENT WHEN PROFILE & EVALUATION ARE AVAILABLE */
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', flexWrap: 'wrap' }}>
                  
                  {/* Readiness Score Card */}
                  <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', minHeight: '340px' }}>
                    <h3 style={{ marginBottom: '20px', color: 'var(--text-muted)', fontSize: '1.1rem' }}>INVESTMENT READINESS SCORE</h3>
                    <div style={{ position: 'relative', width: '180px', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg width="180" height="180" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                        <circle cx="50" cy="50" r="40" fill="transparent" stroke="rgba(255,255,255,0.03)" strokeWidth="8" />
                        <circle 
                          cx="50" 
                          cy="50" 
                          r="40" 
                          fill="transparent" 
                          stroke={evaluation.scores.overall >= 80 ? 'var(--success)' : evaluation.scores.overall >= 60 ? 'var(--secondary)' : 'var(--warning)'} 
                          strokeWidth="8" 
                          strokeDasharray={2 * Math.PI * 40}
                          strokeDashoffset={2 * Math.PI * 40 * (1 - evaluation.scores.overall / 100)}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <span style={{ fontSize: '2.5rem', fontWeight: 800, fontFamily: 'var(--font-title)' }}>{evaluation.scores.overall}%</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>READY</span>
                      </div>
                    </div>
                    <div style={{ marginTop: '20px' }}>
                      <span className={`badge ${evaluation.scores.overall >= 80 ? 'badge-success' : evaluation.scores.overall >= 60 ? 'badge-secondary' : 'badge-warning'}`} style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
                        {evaluation.scores.overall >= 80 ? 'High Readiness' : evaluation.scores.overall >= 60 ? 'Moderate Readiness' : 'Pre-Investment Stage'}
                      </span>
                    </div>
                  </div>

                  {/* Spider Radar Chart */}
                  <div className="glass-card" style={{ minHeight: '340px', display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ marginBottom: '20px', color: 'var(--text-muted)', fontSize: '1.1rem' }}>METRICS EVALUATION RADAR</h3>
                    <div style={{ flex: 1, minHeight: '230px' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
                          <PolarGrid stroke="rgba(255,255,255,0.08)" />
                          <PolarAngleAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} />
                          <Radar name="Readiness" dataKey="score" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.25} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* VC Interview Banner */}
                <div className="glass-card" style={{
                  background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(6, 182, 212, 0.05) 100%)',
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '30px',
                  flexWrap: 'wrap',
                  gap: '20px'
                }}>
                  <div style={{ maxWidth: '600px' }}>
                    <span className="badge badge-secondary" style={{ marginBottom: '10px' }}>
                      🤖 AI VC Simulator
                    </span>
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>
                      {evaluation.interviewCompleted ? 'Interactive VC Interview Completed' : 'Simulate an Interactive Pitch Session'}
                    </h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      Answer context-aware inquiries covering competitive moat, product roadmap, financial models, and team execution. Your answers modify your investment readiness scores.
                    </p>
                  </div>
                  <Link to="/interview" className="btn btn-primary" style={{ padding: '12px 24px' }}>
                    {evaluation.interviewCompleted ? 'Review Chat Transcripts' : 'Start AI VC Interview'} <FaArrowRight />
                  </Link>
                </div>

                {/* Matched Funding Opportunities */}
                <div className="glass-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <h3 style={{ fontSize: '1.4rem' }}>Matched Funding & Capital Schemes</h3>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Direct matched accelerator programs, government seed grants, and VC firms based on your sector and readiness.</p>
                    </div>
                    <span className="badge badge-primary">{matches.length} Matches Found</span>
                  </div>

                  {matches.length === 0 ? (
                    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No opportunities match your startup criteria. Try adjusting your industry, stage, or funding needed in your profile.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                      {matches.map((match) => (
                        <div key={match._id} className="glass-panel" style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '20px',
                          borderLeft: `4px solid ${
                            match.matchScore >= 85 ? 'var(--success)' : match.matchScore >= 70 ? 'var(--secondary)' : 'var(--warning)'
                          }`
                        }}>
                          <div style={{ flex: 1, minWidth: '280px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                              <h4 style={{ fontSize: '1.1rem' }}>{match.opportunity.name}</h4>
                              <span className={`badge ${
                                match.opportunity.type === 'VC' ? 'badge-primary' : 
                                match.opportunity.type === 'Grant' ? 'badge-secondary' : 
                                match.opportunity.type === 'Incubator' ? 'badge-warning' : 'badge-success'
                              }`} style={{ fontSize: '0.65rem' }}>
                                {match.opportunity.type}
                              </span>
                            </div>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                              {match.opportunity.description}
                            </p>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                              <span><strong>Focus:</strong> {match.opportunity.focusIndustries.join(', ')}</span>
                              <span>•</span>
                              <span><strong>Typical range:</strong> ${match.opportunity.fundingRange.min.toLocaleString()} - ${match.opportunity.fundingRange.max.toLocaleString()}</span>
                            </p>
                            <div style={{
                              marginTop: '10px',
                              padding: '8px 12px',
                              background: 'rgba(255,255,255,0.02)',
                              border: '1px solid rgba(255,255,255,0.04)',
                              borderRadius: 'var(--radius-sm)',
                              fontSize: '0.8rem',
                              color: 'var(--text-muted)'
                            }}>
                              <strong>AI Match Rationale:</strong> {match.matchReason}
                            </div>
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', minWidth: '120px' }}>
                            <div style={{ textAlign: 'center' }}>
                              <span style={{
                                fontSize: '1.8rem',
                                fontWeight: 800,
                                color: match.matchScore >= 85 ? 'var(--success)' : match.matchScore >= 70 ? 'var(--secondary)' : 'var(--warning)'
                              }}>{match.matchScore}%</span>
                              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>MATCH MATCH</div>
                            </div>

                            {match.status === 'Applied' ? (
                              <span className="badge badge-success" style={{ width: '100%', textAlign: 'center', display: 'inline-block' }}>Applied</span>
                            ) : (
                              <button 
                                onClick={() => handleApply(match._id)} 
                                className="btn btn-outline" 
                                style={{ padding: '6px 12px', fontSize: '0.75rem', width: '100%' }}
                              >
                                Mark Applied
                              </button>
                            )}

                            {match.opportunity.website && (
                              <a href={match.opportunity.website} target="_blank" rel="noreferrer" style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                Website <FaExternalLinkAlt size={8} />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default FounderDashboard;
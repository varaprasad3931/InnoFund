import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { getAllStartups } from '../services/startupService';
import { getEvaluationByStartupId } from '../services/evaluationService';
import { FaSearch, FaFilter, FaChartLine, FaEnvelope, FaBuilding, FaUser, FaCompass, FaExternalLinkAlt, FaBrain } from 'react-icons/fa';

function InvestorDashboard() {
  const [startups, setStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [minScore, setMinScore] = useState(0);
  const [selectedStartup, setSelectedStartup] = useState(null);
  const [selectedEvaluation, setSelectedEvaluation] = useState(null);
  const [evalLoading, setEvalLoading] = useState(false);
  const [actions, setActions] = useState({}); // state for "Applied", "Call scheduled"

  useEffect(() => {
    const fetchStartups = async () => {
      try {
        const res = await getAllStartups();
        if (res.success) {
          // Pre-fetch basic evaluations for all startups to show overall scores
          const startupData = res.data;
          
          const enriched = await Promise.all(startupData.map(async (st) => {
            try {
              const evalRes = await getEvaluationByStartupId(st._id);
              return { 
                ...st, 
                score: evalRes.success ? evalRes.data.scores.overall : null,
                evaluation: evalRes.success ? evalRes.data : null 
              };
            } catch (e) {
              return { ...st, score: null, evaluation: null };
            }
          }));

          setStartups(enriched);
        }
      } catch (err) {
        console.error('Error fetching startups for investors:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStartups();
  }, []);

  const handleInspectStartup = async (startup) => {
    setSelectedStartup(startup);
    setSelectedEvaluation(null);

    if (startup.evaluation) {
      setSelectedEvaluation(startup.evaluation);
      return;
    }

    try {
      setEvalLoading(true);
      const evalRes = await getEvaluationByStartupId(startup._id);
      if (evalRes.success) {
        setSelectedEvaluation(evalRes.data);
      }
    } catch (e) {
      console.log('No evaluation found for this startup.');
    } finally {
      setEvalLoading(false);
    }
  };

  const handleAction = (startupId, type) => {
    setActions(prev => ({
      ...prev,
      [startupId]: type
    }));
  };

  // Filter calculations
  const filteredStartups = startups.filter(st => {
    const matchesSearch = st.companyName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          st.industry.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          st.tagline.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStage = stageFilter === 'All' || st.stage === stageFilter;
    const matchesScore = (st.score || 0) >= minScore;
    
    return matchesSearch && matchesStage && matchesScore;
  });

  if (loading) {
    return (
      <div className="dashboard-container">
        <Sidebar />
        <main className="dashboard-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="animate-pulse-glow" style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Loading Deal Flow Pipeline...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <Sidebar />

      <main className="dashboard-content fade-in" style={{ display: 'grid', gridTemplateColumns: selectedStartup ? '1fr 400px' : '1fr', gap: '30px' }}>
        
        {/* Deal pipeline feed */}
        <div>
          <div style={{ marginBottom: '30px' }}>
            <h1 style={{ fontSize: '2.2rem' }}>Investor Deal Flow</h1>
            <p style={{ color: 'var(--text-muted)' }}>Screen innovative startup applications and review AI readiness profiles.</p>
          </div>

          {/* Quick Stats Banner */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
            <div className="glass-card" style={{ padding: '16px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>STARTUPS IN PIPELINE</span>
              <h3 style={{ fontSize: '1.8rem', color: 'var(--secondary)' }}>{startups.length}</h3>
            </div>
            <div className="glass-card" style={{ padding: '16px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>VETTED (SCORE 80%+)</span>
              <h3 style={{ fontSize: '1.8rem', color: 'var(--success)' }}>
                {startups.filter(st => st.score >= 80).length}
              </h3>
            </div>
            <div className="glass-card" style={{ padding: '16px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>TOTAL CAPITAL SOUGHT</span>
              <h3 style={{ fontSize: '1.8rem' }}>
                ${startups.reduce((acc, curr) => acc + (curr.fundingNeeded || 0), 0).toLocaleString()}
              </h3>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="glass-card" style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '24px', alignItems: 'center' }}>
            <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Search startups, keywords, sector..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ paddingLeft: '40px' }}
              />
              <FaSearch style={{ position: 'absolute', left: '16px', top: '16px', color: 'var(--text-muted)' }} />
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <FaFilter style={{ color: 'var(--secondary)' }} />
              <select
                className="form-select"
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
                style={{ width: '150px' }}
              >
                <option value="All">All Stages</option>
                <option value="Idea">Idea</option>
                <option value="Prototype">Prototype</option>
                <option value="Pre-seed">Pre-seed</option>
                <option value="Seed">Seed</option>
                <option value="Series A+">Series A+</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Min Score:</span>
              <select
                className="form-select"
                value={minScore}
                onChange={(e) => setMinScore(Number(e.target.value))}
                style={{ width: '90px' }}
              >
                <option value={0}>0%</option>
                <option value={60}>60%</option>
                <option value={70}>70%</option>
                <option value={80}>80%</option>
                <option value={90}>90%</option>
              </select>
            </div>
          </div>

          {/* Startups List */}
          <div className="glass-card" style={{ padding: '10px' }}>
            {filteredStartups.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                No startups found matching your filter criteria.
              </div>
            ) : (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Sector</th>
                    <th>Stage</th>
                    <th>Funding Need</th>
                    <th>AI Score</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStartups.map((st) => (
                    <tr key={st._id} style={{ cursor: 'pointer' }} onClick={() => handleInspectStartup(st)}>
                      <td>
                        <div>
                          <strong style={{ color: '#fff' }}>{st.companyName}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '280px' }}>
                            {st.tagline}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>{st.industry}</span>
                      </td>
                      <td>{st.stage}</td>
                      <td>${st.fundingNeeded.toLocaleString()}</td>
                      <td>
                        {st.score !== null ? (
                          <span className={`badge ${st.score >= 80 ? 'badge-success' : st.score >= 60 ? 'badge-primary' : 'badge-warning'}`} style={{ fontWeight: 'bold' }}>
                            {st.score}%
                          </span>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pending Evaluation</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          {actions[st._id] ? (
                            <span className={`badge ${actions[st._id] === 'Call' ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '0.7rem' }}>
                              {actions[st._id] === 'Call' ? 'Call Scheduled' : 'Passed'}
                            </span>
                          ) : (
                            <>
                              <button onClick={() => handleAction(st._id, 'Call')} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.75rem', borderColor: 'var(--success)', color: 'var(--success)' }}>
                                Call
                              </button>
                              <button onClick={() => handleAction(st._id, 'Pass')} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.75rem', borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                                Pass
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Selected Startup Detail Drawer (Right side) */}
        {selectedStartup && (
          <div className="glass-card fade-in" style={{ display: 'flex', flexDirection: 'column', height: 'fit-content', borderLeft: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '15px' }}>
              <div>
                <h2 style={{ fontSize: '1.4rem' }}>{selectedStartup.companyName}</h2>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Founder: {selectedStartup.founder?.name} ({selectedStartup.founder?.email})</span>
              </div>
              <button onClick={() => setSelectedStartup(null)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.2rem', cursor: 'pointer' }}>×</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', overflowY: 'auto', maxHeight: 'calc(100vh - 200px)' }}>
              <div>
                <strong style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>TAGLINE</strong>
                <p style={{ fontSize: '0.9rem' }}>{selectedStartup.tagline}</p>
              </div>

              <div>
                <strong style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>PROPOSAL DESCRIPTION</strong>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>{selectedStartup.description}</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <strong style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>TEAM SIZE</strong>
                  <p style={{ fontSize: '0.85rem' }}>{selectedStartup.teamSize} members</p>
                </div>
                <div>
                  <strong style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>BUSINESS MODEL</strong>
                  <p style={{ fontSize: '0.85rem' }}>{selectedStartup.businessModel}</p>
                </div>
              </div>

              {selectedStartup.competitors && (
                <div>
                  <strong style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>COMPETITORS</strong>
                  <p style={{ fontSize: '0.85rem' }}>{selectedStartup.competitors}</p>
                </div>
              )}

              {/* Evaluation score details */}
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '15px', marginTop: '10px' }}>
                <h4 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
                  <FaBrain style={{ color: 'var(--primary)' }} /> AI Assessment Report
                </h4>

                {evalLoading ? (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Loading detailed AI evaluation...</p>
                ) : selectedEvaluation ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                      <span style={{ fontSize: '0.85rem' }}>Overall Readiness:</span>
                      <strong style={{ color: 'var(--success)' }}>{selectedEvaluation.scores?.overall}%</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                      <span style={{ fontSize: '0.85rem' }}>Innovation Score:</span>
                      <span>{selectedEvaluation.scores?.innovation}%</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                      <span style={{ fontSize: '0.85rem' }}>Market Potential:</span>
                      <span>{selectedEvaluation.scores?.marketPotential}%</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                      <span style={{ fontSize: '0.85rem' }}>Scalability:</span>
                      <span>{selectedEvaluation.scores?.scalability}%</span>
                    </div>

                    <div style={{ marginTop: '10px' }}>
                      <strong style={{ fontSize: '0.8rem', color: 'var(--success)' }}>TOP STRENGTH</strong>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{selectedEvaluation.strengths?.[0]}</p>
                    </div>

                    <div style={{ marginTop: '10px' }}>
                      <strong style={{ fontSize: '0.8rem', color: 'var(--danger)' }}>PRIMARY RISK</strong>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{selectedEvaluation.risks?.[0]}</p>
                    </div>
                  </div>
                ) : (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No AI report generated for this startup yet.</p>
                )}
              </div>

            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default InvestorDashboard;
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { getMyStartup } from '../services/startupService';
import { getMyEvaluation, startVCInterview, submitInterviewAnswer } from '../services/evaluationService';
import { FaBrain, FaChevronLeft, FaPaperPlane, FaUserCircle, FaRobot, FaTrophy, FaArrowRight } from 'react-icons/fa';

function VCInterview() {
  const [startup, setStartup] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [transcript, setTranscript] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const navigate = useNavigate();
  const chatEndRef = useRef(null);

  const scrollChat = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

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
              // Set state if interview was already running or completed
              if (evalRes.data.interviewTranscript && evalRes.data.interviewTranscript.length > 0) {
                setInterviewStarted(true);
                setTranscript(evalRes.data.interviewTranscript);
                
                // Check if last question was answered
                const lastTurn = evalRes.data.interviewTranscript[evalRes.data.interviewTranscript.length - 1];
                if (lastTurn.answer === '') {
                  setCurrentQuestion(lastTurn.question);
                } else if (evalRes.data.interviewCompleted) {
                  setFinished(true);
                }
              }
            }
          } catch (e) {
            console.log('No evaluation found.');
          }
        }
      } catch (err) {
        console.log('Error fetching startup profile for interview.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  useEffect(() => {
    scrollChat();
  }, [transcript, currentQuestion]);

  const handleStartInterview = async () => {
    try {
      setSubmitting(true);
      setErrorMsg('');
      const res = await startVCInterview();
      if (res.success) {
        setInterviewStarted(true);
        setTranscript(res.data.transcript);
        setCurrentQuestion(res.data.nextQuestion);
        setFeedback(res.data.feedback);
        setFinished(false);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error starting interview simulator.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendAnswer = async (e) => {
    e.preventDefault();
    if (!currentAnswer.trim() || submitting) return;

    try {
      setSubmitting(true);
      setErrorMsg('');
      
      const res = await submitInterviewAnswer(currentAnswer);
      if (res.success) {
        setTranscript(res.data.transcript);
        setCurrentAnswer('');
        
        if (res.data.isFinished) {
          setFinished(true);
          setCurrentQuestion('');
          setFeedback('Interview complete. Thank you for your responses.');
        } else {
          setCurrentQuestion(res.data.nextQuestion);
          setFeedback(res.data.feedback);
        }
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error submitting answer.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <Sidebar />
        <main className="dashboard-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="animate-pulse-glow" style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Preparing Interview Room...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <Sidebar />

      <main className="dashboard-content" style={{ display: 'flex', flexDirection: 'column', height: '100vh', paddingBottom: '20px' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px', flexShrink: 0 }}>
          <button onClick={() => navigate('/dashboard')} className="btn btn-outline" style={{ padding: '8px 12px' }}>
            <FaChevronLeft /> Back
          </button>
          <div>
            <h1 style={{ fontSize: '1.8rem' }}>AI VC Interview Simulator</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Simulated VC Pitch and Partner Q&A session.</p>
          </div>
        </div>

        {errorMsg && (
          <div className="badge badge-danger" style={{ display: 'block', width: '100%', padding: '12px', textTransform: 'none', marginBottom: '15px', flexShrink: 0 }}>
            {errorMsg}
          </div>
        )}

        {!startup ? (
          <div className="glass-card" style={{ textAlign: 'center', padding: '60px 40px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h2 style={{ marginBottom: '10px' }}>Create Profile First</h2>
            <p style={{ color: 'var(--text-muted)' }}>You must create a startup profile before you can start the VC interview simulation.</p>
          </div>
        ) : !interviewStarted ? (
          /* Landing Screen for Interview */
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '30px', flex: 1, minHeight: 0 }}>
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: '40px' }}>
              <FaBrain style={{ fontSize: '4rem', color: 'var(--secondary)', marginBottom: '20px' }} />
              <h2 style={{ marginBottom: '12px' }}>Enter the Pitch Simulator</h2>
              <p style={{ color: 'var(--text-muted)', maxWidth: '600px', marginBottom: '30px' }}>
                You are pitching to **Vance**, a tech partner specializing in early-stage fintech, SaaS, and AI investments. Vance will review your startup profile and ask a series of 4 critical questions focusing on Moats, GTM Strategy, Economics, and Team.
              </p>
              <button 
                onClick={handleStartInterview} 
                className="btn btn-primary animate-pulse-glow" 
                style={{ padding: '14px 36px' }}
                disabled={submitting}
              >
                {submitting ? 'Preparing...' : 'Start Interview Simulation'}
              </button>
            </div>

            {/* VC Profile info */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ fontSize: '1.2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>Venture Partner Profile</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <FaUserCircle size={48} style={{ color: 'var(--primary)' }} />
                <div>
                  <h4 style={{ fontSize: '1.05rem' }}>Vance</h4>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Partner, Vertex Capital</span>
                </div>
              </div>
              <div>
                <strong style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Focus Areas:</strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
                  <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>AI/ML</span>
                  <span className="badge badge-secondary" style={{ fontSize: '0.65rem' }}>FinTech</span>
                  <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>B2B SaaS</span>
                </div>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                Vance is known for rigorous questioning about unit economics, scale defensibility, and team execution. He has zero patience for vague buzzwords. Answer clearly and quantitatively for the best readiness score.
              </p>
            </div>
          </div>
        ) : (
          /* Live Chat Room */
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '25px', flex: 1, minHeight: 0 }}>
            
            {/* Chat Area */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', padding: '20px', minHeight: 0 }}>
              
              {/* Message log */}
              <div style={{ flex: 1, overflowY: 'auto', paddingRight: '10px', display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '20px' }}>
                
                {/* Intro message */}
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', maxWidth: '80%' }}>
                  <div style={{ background: 'rgba(139, 92, 246, 0.15)', borderRadius: '50%', padding: '10px', color: 'var(--primary)', flexShrink: 0 }}>
                    <FaRobot />
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '14px 18px', borderRadius: '0 var(--radius-md) var(--radius-md) var(--radius-md)', border: '1px solid var(--border-color)' }}>
                    <p style={{ fontSize: '0.9rem' }}>Welcome to Vertex Capital. I have read the profile for <strong>{startup.companyName}</strong>. Let's explore your concept in depth.</p>
                  </div>
                </div>

                {transcript.map((turn, index) => (
                  <React.Fragment key={index}>
                    {/* Question */}
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', maxWidth: '80%' }}>
                      <div style={{ background: 'rgba(139, 92, 246, 0.15)', borderRadius: '50%', padding: '10px', color: 'var(--primary)', flexShrink: 0 }}>
                        <FaRobot />
                      </div>
                      <div style={{ background: 'rgba(255,255,255,0.02)', padding: '14px 18px', borderRadius: '0 var(--radius-md) var(--radius-md) var(--radius-md)', border: '1px solid var(--border-color)' }}>
                        <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--secondary)', marginBottom: '4px' }}>Question {index + 1}</p>
                        <p style={{ fontSize: '0.9rem' }}>{turn.question}</p>
                      </div>
                    </div>

                    {/* Answer (if filled) */}
                    {turn.answer && (
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', alignSelf: 'flex-end', maxWidth: '80%', flexDirection: 'row-reverse' }}>
                        <div style={{ background: 'rgba(6, 182, 212, 0.15)', borderRadius: '50%', padding: '10px', color: 'var(--secondary)', flexShrink: 0 }}>
                          <FaUserCircle />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                          <div style={{ background: 'rgba(139, 92, 246, 0.08)', padding: '14px 18px', borderRadius: 'var(--radius-md) 0 var(--radius-md) var(--radius-md)', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
                            <p style={{ fontSize: '0.9rem' }}>{turn.answer}</p>
                          </div>
                          
                          {/* Feedback for this answer */}
                          {turn.feedback && (
                            <div style={{
                              background: 'rgba(255, 255, 255, 0.02)',
                              border: '1px dashed var(--border-color)',
                              padding: '10px 14px',
                              borderRadius: 'var(--radius-sm)',
                              fontSize: '0.8rem',
                              maxWidth: '450px',
                              color: 'var(--text-muted)'
                            }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                <strong style={{ color: 'var(--success)' }}>Vance's Critique</strong>
                                <span style={{ color: 'var(--primary)', fontWeight: 700 }}><FaTrophy size={10} /> Score: {turn.score}/100</span>
                              </div>
                              <p>{turn.feedback}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                ))}

                {/* Next Question (Not yet answered) */}
                {!finished && currentQuestion && (
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', maxWidth: '80%' }}>
                    <div style={{ background: 'rgba(139, 92, 246, 0.15)', borderRadius: '50%', padding: '10px', color: 'var(--primary)', flexShrink: 0 }}>
                      <FaRobot />
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.02)', padding: '14px 18px', borderRadius: '0 var(--radius-md) var(--radius-md) var(--radius-md)', border: '1px solid var(--border-color)' }}>
                      <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--secondary)', marginBottom: '4px' }}>Next Inquiry</p>
                      <p style={{ fontSize: '0.9rem' }}>{currentQuestion}</p>
                    </div>
                  </div>
                )}

                {finished && (
                  <div className="glass-panel" style={{
                    textAlign: 'center',
                    background: 'rgba(16, 185, 129, 0.05)',
                    border: '1px solid rgba(16, 185, 129, 0.2)',
                    padding: '24px',
                    borderRadius: 'var(--radius-md)'
                  }}>
                    <FaTrophy style={{ color: 'var(--warning)', fontSize: '2.5rem', marginBottom: '10px' }} />
                    <h3 style={{ marginBottom: '8px' }}>Simulation Successfully Concluded!</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px' }}>
                      Vance has completed your partner review. The results have been integrated into your investment readiness score.
                    </p>
                    <button onClick={() => navigate('/report')} className="btn btn-success">
                      View Investment Report <FaArrowRight />
                    </button>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Chat Input */}
              {!finished && (
                <form onSubmit={handleSendAnswer} style={{
                  display: 'flex',
                  gap: '12px',
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: '20px',
                  flexShrink: 0
                }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Type your response to Vance..."
                    value={currentAnswer}
                    onChange={(e) => setCurrentAnswer(e.target.value)}
                    disabled={submitting}
                    required
                  />
                  <button type="submit" className="btn btn-primary" disabled={submitting || !currentAnswer.trim()} style={{ flexShrink: 0, width: '48px', height: '48px', padding: 0 }}>
                    <FaPaperPlane />
                  </button>
                </form>
              )}

            </div>

            {/* Sidebar Room Panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', overflowY: 'auto' }}>
              <div className="glass-card">
                <h3 style={{ fontSize: '1.1rem', marginBottom: '15px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>Active Session</h3>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: finished ? 'var(--success)' : '#ef4444', animation: finished ? 'none' : 'fadeIn 1s infinite alternate' }} />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{finished ? 'Completed' : 'Simulating Live'}</span>
                </div>

                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div>
                    <strong>Startup:</strong> {startup.companyName}
                  </div>
                  <div>
                    <strong>Sector:</strong> {startup.industry}
                  </div>
                  <div>
                    <strong>Inquiries answered:</strong> {transcript.filter(t => t.answer !== '').length} / 4
                  </div>
                </div>
              </div>

              <div className="glass-card" style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '10px' }}>Interview Guidance</h3>
                <ul style={{ fontSize: '0.8rem', color: 'var(--text-muted)', paddingLeft: '15px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <li>Quantify responses with statistics, growth ratios, CAC, or revenues where possible.</li>
                  <li>Address specific competitors directly instead of saying "we have no competition".</li>
                  <li>Highlight team skillsets and why you are suited to execute.</li>
                  <li>Write answers in detail. One-sentence replies will receive poor grading scores.</li>
                </ul>
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}

export default VCInterview;
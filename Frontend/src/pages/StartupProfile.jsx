import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { getMyStartup, createOrUpdateStartup } from '../services/startupService';
import { runInitialEvaluation } from '../services/evaluationService';
import { FaBuilding, FaDollarSign, FaUsers, FaCompass, FaChevronLeft, FaCheck } from 'react-icons/fa';

function StartupProfile() {
  const [formData, setFormData] = useState({
    companyName: '',
    tagline: '',
    description: '',
    industry: '',
    stage: 'Idea',
    fundingNeeded: '',
    teamSize: 1,
    businessModel: '',
    competitors: ''
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await getMyStartup();
        if (res.success && res.data) {
          setFormData({
            companyName: res.data.companyName || '',
            tagline: res.data.tagline || '',
            description: res.data.description || '',
            industry: res.data.industry || '',
            stage: res.data.stage || 'Idea',
            fundingNeeded: res.data.fundingNeeded || '',
            teamSize: res.data.teamSize || 1,
            businessModel: res.data.businessModel || '',
            competitors: res.data.competitors || ''
          });
        }
      } catch (err) {
        console.log('No startup profile found, user can fill from scratch.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'teamSize' || name === 'fundingNeeded' ? (value === '' ? '' : Number(value)) : value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await createOrUpdateStartup(formData);
      if (res.success) {
        setSuccessMsg('Startup profile saved successfully!');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error saving profile. Please check inputs.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndEvaluate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setEvaluating(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      // 1. Save profile
      const saveRes = await createOrUpdateStartup(formData);
      if (saveRes.success) {
        // 2. Trigger Evaluation
        const evalRes = await runInitialEvaluation();
        if (evalRes.success) {
          navigate('/dashboard');
        }
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error processing AI evaluation.');
    } finally {
      setSaving(false);
      setEvaluating(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <Sidebar />
        <main className="dashboard-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="animate-pulse-glow" style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Loading Profile Details...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <Sidebar />

      <main className="dashboard-content fade-in">
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
          <button onClick={() => navigate('/dashboard')} className="btn btn-outline" style={{ padding: '8px 12px' }}>
            <FaChevronLeft /> Back
          </button>
          <div>
            <h1 style={{ fontSize: '2rem' }}>Startup Profile</h1>
            <p style={{ color: 'var(--text-muted)' }}>Details about your business idea used to compute funding readiness.</p>
          </div>
        </div>

        {successMsg && (
          <div className="badge badge-success" style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '12px', textTransform: 'none', marginBottom: '20px', textAlign: 'left' }}>
            <FaCheck /> {successMsg}
          </div>
        )}

        {errorMsg && (
          <div className="badge badge-danger" style={{ display: 'block', width: '100%', padding: '12px', textTransform: 'none', marginBottom: '20px', textAlign: 'left' }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSave} className="glass-card" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          
          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Company / Product Name</label>
            <input
              type="text"
              name="companyName"
              className="form-input"
              placeholder="e.g. PayFlow AI"
              value={formData.companyName}
              onChange={handleChange}
              disabled={saving}
              required
            />
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Tagline (One-line Pitch)</label>
            <input
              type="text"
              name="tagline"
              className="form-input"
              placeholder="e.g. Autonomous AI receivables factoring for tech startups"
              value={formData.tagline}
              onChange={handleChange}
              disabled={saving}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label"><FaCompass /> Sector / Industry</label>
            <input
              type="text"
              name="industry"
              className="form-input"
              placeholder="e.g. FinTech, AI, HealthTech"
              value={formData.industry}
              onChange={handleChange}
              disabled={saving}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Development Stage</label>
            <select
              name="stage"
              className="form-select"
              value={formData.stage}
              onChange={handleChange}
              disabled={saving}
            >
              <option value="Idea">Idea Stage</option>
              <option value="Prototype">Prototype / MVP</option>
              <option value="Pre-seed">Pre-seed / Bootstrapped</option>
              <option value="Seed">Seed Round</option>
              <option value="Series A+">Series A or beyond</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label"><FaDollarSign /> Funding Needed (USD)</label>
            <input
              type="number"
              name="fundingNeeded"
              className="form-input"
              placeholder="e.g. 500000"
              value={formData.fundingNeeded}
              onChange={handleChange}
              disabled={saving}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label"><FaUsers /> Full-Time Team Size</label>
            <input
              type="number"
              name="teamSize"
              className="form-input"
              placeholder="e.g. 3"
              value={formData.teamSize}
              onChange={handleChange}
              disabled={saving}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Business Model</label>
            <input
              type="text"
              name="businessModel"
              className="form-input"
              placeholder="e.g. SaaS, Marketplace, Transaction Fee"
              value={formData.businessModel}
              onChange={handleChange}
              disabled={saving}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Key Competitors (Comma separated)</label>
            <input
              type="text"
              name="competitors"
              className="form-input"
              placeholder="e.g. Stripe, Brex, Ramp"
              value={formData.competitors}
              onChange={handleChange}
              disabled={saving}
            />
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label className="form-label">Detailed Business & Proposal Description</label>
            <textarea
              name="description"
              className="form-textarea"
              placeholder="Provide a detailed explanation of what problem you are solving, your solution architecture, target customer demographics, traction (if any), and how the funding will be utilized to achieve milestones."
              value={formData.description}
              onChange={handleChange}
              disabled={saving}
              required
            />
          </div>

          <div style={{ gridColumn: 'span 2', display: 'flex', gap: '20px', justifyContent: 'flex-end', marginTop: '10px' }}>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn btn-outline"
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-outline"
              disabled={saving}
            >
              {saving && !evaluating ? 'Saving...' : 'Save Profile Only'}
            </button>
            <button
              type="button"
              onClick={handleSaveAndEvaluate}
              className="btn btn-primary"
              disabled={saving}
            >
              {evaluating ? 'Analyzing Proposal...' : 'Save & Run AI Evaluation'}
            </button>
          </div>

        </form>
      </main>
    </div>
  );
}

export default StartupProfile;
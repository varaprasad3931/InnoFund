import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { getAllOpportunities, createOpportunity } from '../services/opportunityService';
import { FaSlidersH, FaPlus, FaCheck, FaExclamationTriangle, FaLink } from 'react-icons/fa';

function AdminDashboard() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    type: 'VC',
    description: '',
    focusIndustriesStr: '',
    targetStagesStr: 'Seed, Series A+',
    minFunding: '',
    maxFunding: '',
    website: ''
  });

  const fetchOpportunities = async () => {
    try {
      const res = await getAllOpportunities();
      if (res.success) {
        setOpportunities(res.data);
      }
    } catch (err) {
      console.error('Error fetching opportunities:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      // Format array inputs
      const payload = {
        name: formData.name,
        type: formData.type,
        description: formData.description,
        focusIndustries: formData.focusIndustriesStr.split(',').map(s => s.trim()).filter(Boolean),
        targetStages: formData.targetStagesStr.split(',').map(s => s.trim()).filter(Boolean),
        fundingRange: {
          min: Number(formData.minFunding) || 0,
          max: Number(formData.maxFunding) || 0
        },
        website: formData.website
      };

      const res = await createOpportunity(payload);
      if (res.success) {
        setSuccessMsg('Opportunity added successfully!');
        setFormData({
          name: '',
          type: 'VC',
          description: '',
          focusIndustriesStr: '',
          targetStagesStr: 'Seed, Series A+',
          minFunding: '',
          maxFunding: '',
          website: ''
        });
        fetchOpportunities();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error creating opportunity.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <Sidebar />
        <main className="dashboard-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="animate-pulse-glow" style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Loading Admin Panel...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <Sidebar />

      <main className="dashboard-content fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '30px' }}>
        
        {/* Main section: Opportunities list */}
        <div>
          <div style={{ marginBottom: '30px' }}>
            <h1 style={{ fontSize: '2.2rem' }}>Opportunity Management</h1>
            <p style={{ color: 'var(--text-muted)' }}>Configure capital options, grants, and incubators for matching.</p>
          </div>

          <div className="glass-card" style={{ padding: '10px' }}>
            <h3 style={{ padding: '15px', fontSize: '1.2rem' }}>Registered Opportunities ({opportunities.length})</h3>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Industries</th>
                  <th>Target Stages</th>
                  <th>Funding Range</th>
                </tr>
              </thead>
              <tbody>
                {opportunities.map((opp) => (
                  <tr key={opp._id}>
                    <td>
                      <div>
                        <strong>{opp.name}</strong>
                        {opp.website && (
                          <div style={{ fontSize: '0.75rem' }}>
                            <a href={opp.website} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--secondary)' }}>
                              <FaLink size={10} /> Website
                            </a>
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${
                        opp.type === 'VC' ? 'badge-primary' : 
                        opp.type === 'Grant' ? 'badge-secondary' : 
                        opp.type === 'Incubator' ? 'badge-warning' : 'badge-success'
                      }`} style={{ fontSize: '0.65rem' }}>
                        {opp.type}
                      </span>
                    </td>
                    <td>{opp.focusIndustries.join(', ')}</td>
                    <td>{opp.targetStages.join(', ')}</td>
                    <td>${opp.fundingRange.min.toLocaleString()} - ${opp.fundingRange.max.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sidebar section: Create Form */}
        <div className="glass-card" style={{ height: 'fit-content' }}>
          <h3 style={{ fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
            <FaPlus /> New Opportunity
          </h3>

          {successMsg && (
            <div className="badge badge-success" style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '10px', textTransform: 'none', marginBottom: '15px' }}>
              <FaCheck /> {successMsg}
            </div>
          )}

          {errorMsg && (
            <div className="badge badge-danger" style={{ display: 'block', width: '100%', padding: '10px', textTransform: 'none', marginBottom: '15px' }}>
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div className="form-group">
              <label className="form-label">Opportunity Name</label>
              <input
                type="text"
                name="name"
                className="form-input"
                placeholder="e.g. Sequoia India Seed Fund"
                value={formData.name}
                onChange={handleChange}
                required
                disabled={saving}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Type</label>
              <select
                name="type"
                className="form-select"
                value={formData.type}
                onChange={handleChange}
                disabled={saving}
              >
                <option value="VC">Venture Capital (VC)</option>
                <option value="Grant">Government / Private Grant</option>
                <option value="Incubator">Accelerator / Incubator</option>
                <option value="Government Scheme">Government Scheme</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Focus Sectors (Comma separated)</label>
              <input
                type="text"
                name="focusIndustriesStr"
                className="form-input"
                placeholder="e.g. FinTech, SaaS, AI, HealthTech"
                value={formData.focusIndustriesStr}
                onChange={handleChange}
                required
                disabled={saving}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Target Stages (Comma separated)</label>
              <input
                type="text"
                name="targetStagesStr"
                className="form-input"
                placeholder="e.g. Seed, Pre-seed"
                value={formData.targetStagesStr}
                onChange={handleChange}
                required
                disabled={saving}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div className="form-group">
                <label className="form-label">Min Funding ($)</label>
                <input
                  type="number"
                  name="minFunding"
                  className="form-input"
                  placeholder="50000"
                  value={formData.minFunding}
                  onChange={handleChange}
                  required
                  disabled={saving}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Max Funding ($)</label>
                <input
                  type="number"
                  name="maxFunding"
                  className="form-input"
                  placeholder="1000000"
                  value={formData.maxFunding}
                  onChange={handleChange}
                  required
                  disabled={saving}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Website URL</label>
              <input
                type="url"
                name="website"
                className="form-input"
                placeholder="https://example.com"
                value={formData.website}
                onChange={handleChange}
                disabled={saving}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Short Description</label>
              <textarea
                name="description"
                className="form-textarea"
                placeholder="Describe key eligibility criteria and capital provisions..."
                value={formData.description}
                onChange={handleChange}
                required
                disabled={saving}
                style={{ minHeight: '80px' }}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ height: '44px', marginTop: '10px' }} disabled={saving}>
              {saving ? 'Creating...' : 'Add Opportunity'}
            </button>
          </form>
        </div>

      </main>
    </div>
  );
}

export default AdminDashboard;
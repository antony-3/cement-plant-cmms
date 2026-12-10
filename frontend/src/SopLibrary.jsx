import { useState, useEffect } from 'react';
import axios from 'axios';
import { styles } from './dashboardStyles';
import SopCard from './SopCard';

const API_URL = import.meta.env.VITE_API_URL || 'https://hidden-lab-4c97cement-api-proxy.anthonymaswan.workers.dev';

export default function SopLibrary({ user }) {
  const [sops, setSops] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingSopId, setEditingSopId] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('MILL OPERATIONS');
  const [objective, setObjective] = useState('');
  const [preChecks, setPreChecks] = useState('');
  const [steps, setSteps] = useState('');

  const canCreateSop = [
    'HOD',
    'ELECTRICAL ENGINEER',
    'INSTRUMENTATION ENGINEER',
    'INSTRUMENTATION SUPERVISOR',
    'ELECTRICAL SUPERVISOR',
  ].includes(user.role);

  const fetchSops = async (query = '') => {
    setLoading(true);
    try {
      const url = query
        ? `${API_URL}/sops?search=${encodeURIComponent(query)}`
        : `${API_URL}/sops`;
      const res = await axios.get(url);
      setSops(res.data.sops);
    } catch (err) {
      console.error('Error fetching SOPs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSops();
  }, []);

  const handleSearch = (e) => {
    const val = e.target.value;
    setSearch(val);
    fetchSops(val);
  };

  const resetForm = () => {
    setTitle('');
    setCategory('MILL OPERATIONS');
    setObjective('');
    setPreChecks('');
    setSteps('');
    setEditingSopId(null);
    setShowForm(false);
  };

  const handleSaveSop = async (e) => {
    e.preventDefault();
    try {
      if (editingSopId) {
        await axios.put(`${API_URL}/sops/${editingSopId}`, {
          title,
          category,
          objective,
          pre_checks: preChecks || null,
          steps,
          updated_by: user.employee_number,
        });
      } else {
        await axios.post(`${API_URL}/sops`, {
          title,
          category,
          objective,
          pre_checks: preChecks || null,
          steps,
          created_by: user.employee_number,
        });
      }
      resetForm();
      fetchSops(search);
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to save SOP');
    }
  };

  const handleEditClick = (sop) => {
    setEditingSopId(sop.sop_id);
    setTitle(sop.title);
    setCategory(sop.category);
    setObjective(sop.objective);
    setPreChecks(sop.pre_checks ? sop.pre_checks.replace(/\\n/g, '\n') : '');
    setSteps(sop.steps ? sop.steps.replace(/\\n/g, '\n') : '');
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteSop = async (sopId, sopTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${sopTitle}"?`)) return;
    try {
      await axios.delete(`${API_URL}/sops/${sopId}`, {
        params: { user_emp: user.employee_number },
      });
      fetchSops(search);
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to delete SOP');
    }
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '12px', width: '100%' }}>
      <div style={{ ...styles.card, marginBottom: '16px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
            marginBottom: '12px',
          }}
        >
          <h3 style={{ margin: 0 }}>📖 Standard Operating Procedures (SOPs)</h3>
          {canCreateSop && (
            <button
              onClick={() => (showForm ? resetForm() : setShowForm(true))}
              style={styles.submitBtn}
            >
              {showForm ? '✖ Cancel' : '➕ Publish New SOP'}
            </button>
          )}
        </div>

        <input
          type="text"
          placeholder="🔍 Search SOPs (e.g., Mill reset, Weigh Feeder, DG, LOTO)..."
          value={search}
          onChange={handleSearch}
          style={{ ...styles.searchInput, width: '100%', boxSizing: 'border-box' }}
        />

        {canCreateSop && showForm && (
          <form
            onSubmit={handleSaveSop}
            style={{
              ...styles.form,
              marginTop: '16px',
              paddingTop: '16px',
              borderTop: '1px solid #e2e8f0',
            }}
          >
            <input
              type="text"
              placeholder="SOP Title (e.g., Kiln Main Drive Startup) *"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={styles.input}
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={styles.input}
            >
              <option value="MILL OPERATIONS">MILL OPERATIONS</option>
              <option value="INSTRUMENTATION">INSTRUMENTATION</option>
              <option value="POWER & BACKUP">POWER &amp; BACKUP</option>
              <option value="SAFETY / LOTO">SAFETY / LOTO</option>
            </select>
            <textarea
              placeholder="Objective (What does this procedure achieve?) *"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              required
              rows={2}
              style={styles.input}
            />
            <textarea
              placeholder="Pre-Checks, Tools & Safety Warnings"
              value={preChecks}
              onChange={(e) => setPreChecks(e.target.value)}
              rows={3}
              style={styles.input}
            />
            <textarea
              placeholder="Step-by-Step Instructions (Put each step on a new line) *"
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              required
              rows={6}
              style={styles.input}
            />
            <button type="submit" style={styles.resolveBtn}>
              {editingSopId ? 'Update SOP' : 'Save & Publish SOP'}
            </button>
          </form>
        )}
      </div>

      {loading ? (
        <p>Loading procedures...</p>
      ) : sops.length === 0 ? (
        <p style={{ color: '#64748b' }}>No SOPs found matching your search.</p>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '16px',
          }}
        >
          {sops.map((sop) => (
            <SopCard
              key={sop.sop_id}
              sop={sop}
              canEdit={canCreateSop}
              onEdit={handleEditClick}
              onDelete={handleDeleteSop}
            />
          ))}
        </div>
      )}
    </div>
  );
}

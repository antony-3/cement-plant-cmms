import { useState, useEffect } from 'react';
import axios from 'axios';
import { styles } from './dashboardStyles';

const API_URL = import.meta.env.VITE_API_URL || 'https://hidden-lab-4c97cement-api-proxy.anthonymaswan.workers.dev';


export default function SopLibrary({ user }) {
  const [sops, setSops] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  // Form states for adding a new SOP
  const [showForm, setShowForm] = useState(false);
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

  const handleCreateSop = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/sops`, {
        title,
        category,
        objective,
        pre_checks: preChecks || null,
        steps,
        created_by: user.employee_number,
      });

      setTitle('');
      setObjective('');
      setPreChecks('');
      setSteps('');
      setShowForm(false);
      fetchSops(search);
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to publish SOP');
    }
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '12px', width: '100%' }}>
      {/* Top Bar: Search & Add SOP Button */}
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
            <button onClick={() => setShowForm(!showForm)} style={styles.submitBtn}>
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

        {/* Collapsible Form for HODs / Engineers / Supervisors */}
        {canCreateSop && showForm && (
          <form
            onSubmit={handleCreateSop}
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
              <option value="POWER & BACKUP">POWER & BACKUP</option>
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
              Save & Publish SOP
            </button>
          </form>
        )}
      </div>

      {/* SOP Card Grid */}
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
            <div
              key={sop.sop_id}
              style={{
                ...styles.card,
                borderTop: '5px solid #0284c7',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                wordBreak: 'break-word',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '6px',
                    marginBottom: '8px',
                  }}
                >
                  <span style={styles.tagPlanned}>{sop.category}</span>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>SOP #{sop.sop_id}</span>
                </div>

                <h3 style={{ margin: '0 0 8px 0', color: '#0f172a' }}>{sop.title}</h3>
                <p style={{ fontSize: '14px', color: '#334155', margin: '0 0 12px 0' }}>
                  <strong>Objective:</strong> {sop.objective}
                </p>

                {sop.pre_checks && (
                  <div
                    style={{
                      backgroundColor: '#fef9c3',
                      borderLeft: '4px solid #eab308',
                      padding: '10px',
                      borderRadius: '4px',
                      marginBottom: '12px',
                      fontSize: '13px',
                      whiteSpace: 'pre-line',
                      color: '#713f12',
                    }}
                  >
                    <strong>⚠️ Pre-Checks & Safety:</strong>
                    <div style={{ marginTop: '4px' }}>{sop.pre_checks.replace(/\\n/g, '\n')}</div>
                  </div>
                )}

                <div
                  style={{
                    backgroundColor: '#f8fafc',
                    padding: '12px',
                    borderRadius: '6px',
                    fontSize: '14px',
                    lineHeight: '1.6',
                    whiteSpace: 'pre-line',
                    color: '#1e293b',
                  }}
                >
                  <strong>📋 Procedure:</strong>
                  <div style={{ marginTop: '6px' }}>{sop.steps.replace(/\\n/g, '\n')}</div>
                </div>
              </div>

              <div
                style={{
                  ...styles.metaLine,
                  marginTop: '14px',
                  paddingTop: '10px',
                  borderTop: '1px solid #e2e8f0',
                }}
              >
                <span>
                  Verified by: <strong>{sop.author_name || sop.created_by}</strong> (
                  {sop.author_role || 'Staff'})
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import axios from 'axios';
import TaskForm from './TaskForm';
import SopLibrary from './SopLibrary';
import TaskCard from './TaskCard';
import { styles } from './dashboardStyles';

const API_URL = import.meta.env.VITE_API_URL || 'https://hidden-lab-4c97cement-api-proxy.anthonymaswan.workers.dev';
export default function Dashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('TASKS');

  const isLeader = [
    'HOD',
    'ELECTRICAL ENGINEER',
    'INSTRUMENTATION ENGINEER',
    'ELECTRICAL SUPERVISOR',
    'INSTRUMENTATION SUPERVISOR',
  ].includes(user.role);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/tasks`);
      setTasks(res.data.tasks || []);
    } catch (err) {
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const filteredTasks = tasks.filter((t) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const eqCode = (t.equipment_id || t.equipment_code || '').toLowerCase();
    const eqName = (t.equipment_name || '').toLowerCase();
    const desc = (t.description || '').toLowerCase();
    const cause = (t.root_cause || '').toLowerCase();
    const action = (t.action_taken || '').toLowerCase();
    const creator = (t.creator_name || t.created_by || '').toLowerCase();
    const assignee = (t.assigned_name || t.assigned_to || '').toLowerCase();

    return (
      eqCode.includes(q) ||
      eqName.includes(q) ||
      desc.includes(q) ||
      cause.includes(q) ||
      action.includes(q) ||
      creator.includes(q) ||
      assignee.includes(q)
    );
  });

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <h2 style={{ margin: 0 }}>⚡ E&amp;I Plant Maintenance Hub</h2>
          <span style={styles.badge}>
            {user.full_name} • {user.role} ({user.employee_number})
          </span>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setActiveTab('TASKS')}
            style={{
              ...styles.logoutBtn,
              backgroundColor: activeTab === 'TASKS' ? '#0284c7' : '#334155',
              fontWeight: '600',
            }}
          >
            🔧 Tasks &amp; Logs
          </button>
          <button
            onClick={() => setActiveTab('SOPS')}
            style={{
              ...styles.logoutBtn,
              backgroundColor: activeTab === 'SOPS' ? '#0284c7' : '#334155',
              fontWeight: '600',
            }}
          >
            📖 SOP Library
          </button>
          <button onClick={() => window.print()} style={styles.printBtn}>
            🖨️ Print Report
          </button>
          <button onClick={onLogout} style={styles.logoutBtn}>
            Log Out
          </button>
        </div>
      </header>

      {activeTab === 'SOPS' ? (
        <SopLibrary user={user} />
      ) : (
        <div style={styles.grid}>
          <TaskForm user={user} onTaskCreated={fetchTasks} />

          <div style={styles.card}>
            <div style={styles.feedHeader}>
              <h3 style={{ margin: 0 }}>📚 Plant Knowledge Base &amp; Task Log</h3>
              <input
                type="search"
                placeholder="🔍 Search tag ID, equipment, fault, or solution..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={styles.searchInput}
              />
            </div>

            {loading ? (
              <p>Loading plant records...</p>
            ) : filteredTasks.length === 0 ? (
              <p style={{ color: '#64748b' }}>No matching records found.</p>
            ) : (
              <div style={styles.taskList}>
                {filteredTasks.map((t) => (
                  <TaskCard
                    key={t.task_id}
                    task={t}
                    user={user}
                    isLeader={isLeader}
                    onRefresh={fetchTasks}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

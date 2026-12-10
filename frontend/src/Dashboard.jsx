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

  const fetchTasks = async (query = '') => {
    setLoading(true);
    try {
      const url = query
        ? `${API_URL}/tasks?search=${encodeURIComponent(query)}`
        : `${API_URL}/tasks`;
      const res = await axios.get(url);
      setTasks(res.data.tasks);
    } catch (err) {
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleSearch = (e) => {
    const val = e.target.value;
    setSearch(val);
    fetchTasks(val);
  };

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
          <TaskForm user={user} onTaskCreated={() => fetchTasks(search)} />

          <div style={styles.card}>
            <div style={styles.feedHeader}>
              <h3 style={{ margin: 0 }}>📚 Plant Knowledge Base &amp; Task Log</h3>
              <input
                type="text"
                placeholder="🔍 Search tag ID, equipment, fault, or solution..."
                value={search}
                onChange={handleSearch}
                style={styles.searchInput}
              />
            </div>

            {loading ? (
              <p>Loading plant records...</p>
            ) : tasks.length === 0 ? (
              <p style={{ color: '#64748b' }}>No matching records found.</p>
            ) : (
              <div style={styles.taskList}>
                {tasks.map((t) => (
                  <TaskCard
                    key={t.task_id}
                    task={t}
                    user={user}
                    isLeader={isLeader}
                    onRefresh={() => fetchTasks(search)}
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

import { useState, useEffect } from 'react';
import axios from 'axios';
import { styles } from './dashboardStyles';
import TaskForm from './TaskForm';
import SopLibrary from './SopLibrary';


const API_URL = import.meta.env.VITE_API_URL || 'https://hidden-lab-4c97cement-api-proxy.anthonymaswan.workers.dev';


export default function Dashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('TASKS'); // 'TASKS' or 'SOPS'


  const [completingTaskId, setCompletingTaskId] = useState(null);
  const [completeCause, setCompleteCause] = useState('');
  const [completeAction, setCompleteAction] = useState('');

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
    axios.get(`${API_URL}/employees`).then((res) => setEmployees(res.data.employees));
  }, []);

  const handleSearch = (e) => {
    const val = e.target.value;
    setSearch(val);
    fetchTasks(val);
  };

  const handleCompleteSubmit = async (taskId) => {
    if (!completeAction.trim()) {
      alert('Please enter the action taken / solution.');
      return;
    }
    try {
      await axios.put(`${API_URL}/tasks/${taskId}/complete`, {
        root_cause: completeCause || null,
        action_taken: completeAction,
      });
      setCompletingTaskId(null);
      setCompleteCause('');
      setCompleteAction('');
      fetchTasks(search);
    } catch (err) {
      alert('Error completing task');
    }
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <h2 style={{ margin: 0 }}>🏭 Electrical & Instrumentation Dept</h2>
          <span style={styles.badge}>
            {user.full_name} ({user.employee_number}) — <strong>{user.role}</strong>
          </span>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setActiveTab('TASKS')}
            style={activeTab === 'TASKS' ? styles.activeTabBlue : styles.logoutBtn}
          >
            🛠️ Tasks & Logs
          </button>
          <button
            onClick={() => setActiveTab('SOPS')}
            style={activeTab === 'SOPS' ? styles.activeTabBlue : styles.logoutBtn}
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
        <TaskForm
          user={user}
          employees={employees}
          onTaskCreated={() => fetchTasks(search)}
        />

        <section style={styles.card}>
          <div style={styles.feedHeader}>
            <h3 style={{ margin: 0 }}>📚 Plant Knowledge Base & Task Log</h3>
            <input
              type="text"
              placeholder="🔍 Search equipment, tag ID, root cause..."
              value={search}
              onChange={handleSearch}
              style={styles.searchInput}
            />
          </div>
          {loading ? (
            <p>Loading records...</p>
          ) : tasks.length === 0 ? (
            <p style={{ color: '#64748b' }}>No matching maintenance logs found.</p>
          ) : (
            <div style={styles.taskList}>
              {tasks.map((t) => (
                <div
                  key={t.task_id}
                  style={{
                    ...styles.taskCard,
                    borderLeft:
                      t.task_type === 'BREAKDOWN' ? '5px solid #dc2626' : '5px solid #0284c7',
                  }}
                >
                  <div style={styles.taskTop}>
                    <div>
                      <span
                        style={
                          t.task_type === 'BREAKDOWN' ? styles.tagBreakdown : styles.tagPlanned
                        }
                      >
                        {t.task_type}
                      </span>{' '}
                      <strong>{t.equipment_name}</strong>{' '}
                      {t.equipment_id && <code style={styles.codeTag}>{t.equipment_id}</code>}
                    </div>
                    <span
                      style={t.status === 'COMPLETED' ? styles.statusDone : styles.statusPending}
                    >
                      {t.status}
                    </span>
                  </div>

                  <p style={{ margin: '8px 0', color: '#1e293b' }}>{t.description}</p>

                  {t.root_cause && (
                    <p style={styles.detailLine}>
                      <strong>🔍 Root Cause:</strong> {t.root_cause}
                    </p>
                  )}
                  {t.action_taken && (
                    <p style={styles.detailLine}>
                      <strong>🛠️ Solution:</strong> {t.action_taken}
                    </p>
                  )}

                  <div style={styles.metaLine}>
                    <span>
                      Assigned: {t.assigned_name ? `${t.assigned_name} (${t.assigned_to})` : (t.assigned_to || 'Unassigned')}
                    </span>

                    <span>Logged: {new Date(t.created_at).toLocaleString()}</span>
                  </div>

                  {t.status !== 'COMPLETED' && (
                    <div style={{ marginTop: '10px' }}>
                      {completingTaskId === t.task_id ? (
                        <div style={styles.completeBox}>
                          <input
                            type="text"
                            placeholder="Root Cause (Optional for planned work)"
                            value={completeCause}
                            onChange={(e) => setCompleteCause(e.target.value)}
                            style={styles.input}
                          />
                          <input
                            type="text"
                            placeholder="Action Taken / Challenges encountered *"
                            value={completeAction}
                            onChange={(e) => setCompleteAction(e.target.value)}
                            style={styles.input}
                          />
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              onClick={() => handleCompleteSubmit(t.task_id)}
                              style={styles.submitBtn}
                            >
                              Confirm Completed
                            </button>
                            <button
                              onClick={() => setCompletingTaskId(null)}
                              style={styles.cancelBtn}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setCompletingTaskId(t.task_id)}
                          style={styles.resolveBtn}
                        >
                          ✅ Mark Completed & Log Report
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
      )}
    </div>
  );
}

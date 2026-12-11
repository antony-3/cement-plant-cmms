import { useState } from 'react';
import axios from 'axios';
import { styles } from './dashboardStyles';
import TaskEditForm from './TaskEditForm';

const API_URL = import.meta.env.VITE_API_URL || 'https://hidden-lab-4c97cement-api-proxy.anthonymaswan.workers.dev';

const formatDateTime = (isoString) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function TaskCard({ task, user, isLeader, onRefresh }) {
  const [completing, setCompleting] = useState(false);
  const [actionNotes, setActionNotes] = useState('');
  const [editing, setEditing] = useState(false);

  const eqCode = task.equipment_id || task.equipment_code;
  const currentEmp = (user.employee_number || '').trim().toUpperCase();
  const creatorEmp = (task.created_by || '').trim().toUpperCase();
  const assigneeEmp = (task.assigned_to || '').trim().toUpperCase();

  const canCompleteTask = () => {
    if (task.status !== 'PENDING' || task.task_type !== 'PLANNED') return false;
    return assigneeEmp ? assigneeEmp === currentEmp : true;
  };

  const canEditLog = () => {
    const isBreakdown = task.task_type === 'BREAKDOWN';
    const isDonePlanned = task.task_type === 'PLANNED' && task.status === 'COMPLETED';
    if (!isBreakdown && !isDonePlanned) return false;

    const ownerId = isBreakdown ? creatorEmp : assigneeEmp;
    if (!ownerId || ownerId !== currentEmp) return false;

    const refTime = task.resolved_at || task.completed_at || task.created_at;
    if (!refTime) return true;
    const hoursOld = (Date.now() - new Date(refTime).getTime()) / (1000 * 60 * 60);
    return hoursOld <= 24;
  };

  const handleComplete = async () => {
    if (!actionNotes.trim()) return alert('Please enter the work/solution done.');
    try {
      await axios.put(`${API_URL}/tasks/${task.task_id}/complete`, {
        action_taken: actionNotes,
        completed_by: user.employee_number,
      });
      setCompleting(false);
      setActionNotes('');
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to complete task');
    }
  };

  const handleDeletePlanned = async () => {
    if (!window.confirm(`Cancel and delete planned task for "${task.equipment_name}"?`)) return;
    try {
      await axios.delete(`${API_URL}/tasks/${task.task_id}`, {
        params: { user_emp: user.employee_number },
      });
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to delete planned task');
    }
  };

  const loggedTime = formatDateTime(task.created_at);
  const completedTime = formatDateTime(task.resolved_at || task.completed_at);

  return (
    <div
      style={{
        ...styles.taskCard,
        borderLeft: task.task_type === 'BREAKDOWN' ? '5px solid #dc2626' : '5px solid #0284c7',
      }}
    >
      <div style={styles.taskTop}>
        <div>
          <span style={task.task_type === 'BREAKDOWN' ? styles.tagBreakdown : styles.tagPlanned}>
            {task.task_type}
          </span>
          {eqCode && <span style={styles.codeTag}>{eqCode}</span>}
        </div>
        <span style={task.status === 'COMPLETED' ? styles.statusDone : styles.statusPending}>
          {task.status}
        </span>
      </div>

      {editing ? (
        <TaskEditForm
          task={task}
          user={user}
          onSaved={() => {
            setEditing(false);
            onRefresh();
          }}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <>
          <h4 style={{ margin: '8px 0 4px 0', color: '#0f172a' }}>{task.equipment_name}</h4>
          <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#334155' }}>{task.description}</p>

          {task.photo_url && (
            <div style={{ margin: '8px 0 10px 0' }}>
              <a href={task.photo_url} target="_blank" rel="noopener noreferrer">
                <img
                  src={task.photo_url}
                  alt={`${task.equipment_name} fault`}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '220px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    objectFit: 'cover',
                    cursor: 'pointer',
                  }}
                />
              </a>
              <span style={{ display: 'block', fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                🔍 Tap image to open full resolution
              </span>
            </div>
          )}

          {task.root_cause && (
            <p style={styles.detailLine}>
              <strong>Root Cause:</strong> {task.root_cause}
            </p>
          )}
          {task.action_taken && (
            <p style={styles.detailLine}>
              <strong>Solution / Action:</strong> {task.action_taken}
            </p>
          )}
        </>
      )}

      <div style={styles.metaLine}>
        <span>
          Logged by: <strong>{task.creator_name || task.created_by}</strong>
          {loggedTime && <span style={{ color: '#475569' }}> • 🕒 {loggedTime}</span>}
          {task.updated_by && (
            <span style={{ color: '#0284c7', marginLeft: '6px' }}>
              (Edited by {task.editor_name || task.updated_by})
            </span>
          )}
        </span>
        {task.task_type === 'PLANNED' && task.assigned_to && (
          <span>
            Assigned to: <strong>{task.assigned_name || task.assigned_to}</strong>
            {task.status === 'COMPLETED' && completedTime && (
              <span style={{ color: '#15803d' }}> • Done: {completedTime}</span>
            )}
          </span>
        )}
      </div>

      <div style={{ marginTop: '10px', display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
        {task.status === 'PENDING' && (
          <>
            {canCompleteTask() ? (
              completing ? (
                <div style={{ ...styles.completeBox, width: '100%' }}>
                  <input
                    type="text"
                    placeholder="Enter work done / solution..."
                    value={actionNotes}
                    onChange={(e) => setActionNotes(e.target.value)}
                    style={styles.input}
                  />
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={handleComplete} style={styles.resolveBtn}>
                      Confirm Done
                    </button>
                    <button onClick={() => setCompleting(false)} style={styles.cancelBtn}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setCompleting(true)} style={styles.resolveBtn}>
                  ✅ Mark Completed
                </button>
              )
            ) : (
              task.task_type === 'PLANNED' &&
              task.assigned_to && (
                <span style={{ fontSize: '12px', color: '#64748b', fontStyle: 'italic' }}>
                  🔒 Only {task.assigned_name || task.assigned_to} can complete this task
                </span>
              )
            )}

            {isLeader && task.task_type === 'PLANNED' && creatorEmp === currentEmp && !completing && (
              <button
                onClick={handleDeletePlanned}
                style={{
                  backgroundColor: '#dc2626',
                  color: '#fff',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: '5px',
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                🗑️ Cancel Task
              </button>
            )}
          </>
        )}

        {canEditLog() && !editing && (
          <button
            onClick={() => setEditing(true)}
            style={{
              backgroundColor: '#0284c7',
              color: '#fff',
              border: 'none',
              padding: '6px 12px',
              borderRadius: '5px',
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            ✏️ Edit Log
          </button>
        )}
      </div>
    </div>
  );
}

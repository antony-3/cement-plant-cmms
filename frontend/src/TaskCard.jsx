import { useState } from 'react';
import axios from 'axios';
import { styles } from './dashboardStyles';


const API_URL = import.meta.env.VITE_API_URL || 'https://hidden-lab-4c97cement-api-proxy.anthonymaswan.workers.dev';

export default function TaskCard({ task, user, isLeader, onRefresh }) {
  const [completing, setCompleting] = useState(false);
  const [actionNotes, setActionNotes] = useState('');

  const [editing, setEditing] = useState(false);
  const [editEqName, setEditEqName] = useState(task.equipment_name || '');
  const [editEqCode, setEditEqCode] = useState(task.equipment_id || task.equipment_code || '');
  const [editDesc, setEditDesc] = useState(task.description || '');
  const [editRootCause, setEditRootCause] = useState(task.root_cause || '');
  const [editActionTaken, setEditActionTaken] = useState(task.action_taken || '');

  const eqCode = task.equipment_id || task.equipment_code;

  const canEditBreakdown = () => {
    if (task.task_type !== 'BREAKDOWN') return false;
    if (isLeader) return true;
    if (task.created_by !== user.employee_number) return false;
    if (!task.created_at) return true;
    const hoursOld = (Date.now() - new Date(task.created_at).getTime()) / (1000 * 60 * 60);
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

  const handleSaveEdit = async () => {
    if (!editEqName.trim() || !editDesc.trim()) {
      return alert('Equipment name and description are required.');
    }
    try {
      await axios.put(`${API_URL}/tasks/${task.task_id}`, {
        equipment_name: editEqName,
        equipment_code: editEqCode || null,
        description: editDesc,
        root_cause: editRootCause || null,
        action_taken: editActionTaken || null,
        updated_by: user.employee_number,
      });
      setEditing(false);
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update breakdown log');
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
        <div style={{ ...styles.form, marginTop: '10px', backgroundColor: '#f8fafc', padding: '12px', borderRadius: '6px' }}>
          <input
            type="text"
            placeholder="Equipment Name *"
            value={editEqName}
            onChange={(e) => setEditEqName(e.target.value)}
            style={styles.input}
          />
          <input
            type="text"
            placeholder="Equipment Code / Tag ID"
            value={editEqCode}
            onChange={(e) => setEditEqCode(e.target.value)}
            style={styles.input}
          />
          <textarea
            placeholder="Fault Description *"
            value={editDesc}
            onChange={(e) => setEditDesc(e.target.value)}
            rows={2}
            style={styles.input}
          />
          <textarea
            placeholder="Root Cause"
            value={editRootCause}
            onChange={(e) => setEditRootCause(e.target.value)}
            rows={2}
            style={styles.input}
          />
          <textarea
            placeholder="Solution / Action Taken"
            value={editActionTaken}
            onChange={(e) => setEditActionTaken(e.target.value)}
            rows={2}
            style={styles.input}
          />
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" onClick={handleSaveEdit} style={styles.resolveBtn}>
              💾 Save Changes
            </button>
            <button type="button" onClick={() => setEditing(false)} style={styles.cancelBtn}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <h4 style={{ margin: '8px 0 4px 0', color: '#0f172a' }}>{task.equipment_name}</h4>
          <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#334155' }}>{task.description}</p>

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
          {task.updated_by && (
            <span style={{ color: '#0284c7', marginLeft: '6px' }}>
              (Edited by {task.updated_by})
            </span>
          )}
        </span>
        {task.assigned_to && (
          <span>
            Assigned to: <strong>{task.assigned_name || task.assigned_to}</strong>
          </span>
        )}
      </div>

      <div style={{ marginTop: '10px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {task.status === 'PENDING' && (
          <>
            {completing ? (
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
            )}

            {isLeader && task.task_type === 'PLANNED' && !completing && (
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

        {canEditBreakdown() && !editing && (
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

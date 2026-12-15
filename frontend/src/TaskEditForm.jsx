import { useState } from 'react';
import axios from 'axios';
import { styles } from './dashboardStyles';

const API_URL = import.meta.env.VITE_API_URL || 'https://hidden-lab-4c97cement-api-proxy.anthonymaswan.workers.dev';

export default function TaskEditForm({ task, user, onSaved, onCancel }) {
  const isPlanned = task.task_type === 'PLANNED';

  const [editEqName, setEditEqName] = useState(task.equipment_name || '');
  const [editEqCode, setEditEqCode] = useState(task.equipment_id || task.equipment_code || '');
  const [editDesc, setEditDesc] = useState(task.description || '');
  const [editRootCause, setEditRootCause] = useState(task.root_cause || '');
  const [editActionTaken, setEditActionTaken] = useState(task.action_taken || '');

  const handleSave = async () => {
    if (!isPlanned && (!editEqName.trim() || !editDesc.trim())) {
      return alert('Equipment name and description are required.');
    }
    if (isPlanned && !editActionTaken.trim()) {
      return alert('Please enter the work / action taken.');
    }

    try {
      await axios.put(`${API_URL}/tasks/${task.task_id}`, {
        equipment_name: isPlanned ? task.equipment_name : editEqName,
        equipment_code: isPlanned ? task.equipment_id || task.equipment_code || null : editEqCode || null,
        description: isPlanned ? task.description : editDesc,
        root_cause: isPlanned ? null : editRootCause || null,
        action_taken: editActionTaken || null,
        updated_by: user.employee_number,
      });
      onSaved();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update log');
    }
  };

  return (
    <div
      style={{
        ...styles.form,
        marginTop: '10px',
        backgroundColor: '#f8fafc',
        padding: '12px',
        borderRadius: '6px',
      }}
    >
      {isPlanned ? (
        <div
          style={{
            backgroundColor: '#e2e8f0',
            padding: '10px',
            borderRadius: '6px',
            fontSize: '13px',
            color: '#334155',
          }}
        >
          <div style={{ fontWeight: '700', color: '#0f172a', marginBottom: '4px' }}>
            🔒 {task.equipment_name} (Assigned Scope — Read Only)
          </div>
          <div>{task.description}</div>
        </div>
      ) : (
        <>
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
            placeholder="Description / Scope *"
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
        </>
      )}

      <textarea
        placeholder={isPlanned ? 'Your Completed Work / Action Taken *' : 'Solution / Action Taken'}
        value={editActionTaken}
        onChange={(e) => setEditActionTaken(e.target.value)}
        rows={3}
        style={styles.input}
      />

      <div style={{ display: 'flex', gap: '8px' }}>
        <button type="button" onClick={handleSave} style={styles.resolveBtn}>
          💾 Save Changes
        </button>
        <button type="button" onClick={onCancel} style={styles.cancelBtn}>
          Cancel
        </button>
      </div>
    </div>
  );
}

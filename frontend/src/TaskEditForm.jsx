import { useState } from 'react';
import axios from 'axios';
import { styles } from './dashboardStyles';

const API_URL = import.meta.env.VITE_API_URL || 'https://hidden-lab-4c97cement-api-proxy.anthonymaswan.workers.dev';

export default function TaskEditForm({ task, user, onSaved, onCancel }) {
  const [editEqName, setEditEqName] = useState(task.equipment_name || '');
  const [editEqCode, setEditEqCode] = useState(task.equipment_id || task.equipment_code || '');
  const [editDesc, setEditDesc] = useState(task.description || '');
  const [editRootCause, setEditRootCause] = useState(task.root_cause || '');
  const [editActionTaken, setEditActionTaken] = useState(task.action_taken || '');

  const handleSave = async () => {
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
      {task.task_type === 'BREAKDOWN' && (
        <textarea
          placeholder="Root Cause"
          value={editRootCause}
          onChange={(e) => setEditRootCause(e.target.value)}
          rows={2}
          style={styles.input}
        />
      )}
      <textarea
        placeholder="Solution / Action Taken"
        value={editActionTaken}
        onChange={(e) => setEditActionTaken(e.target.value)}
        rows={2}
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

import { useState } from 'react';
import axios from 'axios';
import { supabase } from './supabaseClient';
import { styles } from './dashboardStyles';

const API_URL =
  import.meta.env.VITE_API_URL ||
  'https://hidden-lab-4c97cement-api-proxy.anthonymaswan.workers.dev';

export default function TaskEditForm({ task, user, onSaved, onCancel }) {
  const isPlanned = task.task_type === 'PLANNED';

  const [editEqName, setEditEqName] = useState(task.equipment_name || '');
  const [editEqCode, setEditEqCode] = useState(task.equipment_id || task.equipment_code || '');
  const [editDesc, setEditDesc] = useState(task.description || '');
  const [editRootCause, setEditRootCause] = useState(task.root_cause || '');
  const [editActionTaken, setEditActionTaken] = useState(task.action_taken || '');
  const [photoFile, setPhotoFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleSave = async () => {
    if (!isPlanned && (!editEqName.trim() || !editDesc.trim())) {
      return alert('Equipment name and description are required.');
    }
    if (isPlanned && !editActionTaken.trim()) {
      return alert('Please enter the work / action taken.');
    }

    setUploading(true);
    let uploadedPhotoUrl = null;

    try {
      if (photoFile) {
        const fileExt = photoFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('breakdown-photos')
          .upload(fileName, photoFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('breakdown-photos')
          .getPublicUrl(fileName);

        uploadedPhotoUrl = urlData.publicUrl;
      }

      await axios.put(`${API_URL}/tasks/${task.task_id}`, {
        equipment_name: isPlanned ? task.equipment_name : editEqName,
        equipment_code: isPlanned
          ? task.equipment_id || task.equipment_code || null
          : editEqCode || null,
        description: isPlanned ? task.description : editDesc,
        root_cause: isPlanned ? null : editRootCause || null,
        action_taken: editActionTaken || null,
        updated_by: user.employee_number,
        photo_url: uploadedPhotoUrl,
      });
      onSaved();
    } catch (err) {
      alert(err.message || err.response?.data?.detail || 'Failed to update log');
    } finally {
      setUploading(false);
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

      <div
        style={{
          backgroundColor: '#ffffff',
          padding: '8px',
          borderRadius: '6px',
          border: '1px dashed #cbd5e1',
        }}
      >
        <label style={{ ...styles.label, display: 'block', marginBottom: '4px' }}>
          📸 {task.photo_url ? 'Replace Photo (Optional):' : 'Attach Photo (Optional):'}
        </label>
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
          style={{ fontSize: '13px', width: '100%' }}
        />
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        <button type="button" onClick={handleSave} disabled={uploading} style={styles.resolveBtn}>
          {uploading ? '⏳ Uploading...' : '💾 Save Changes'}
        </button>
        <button type="button" onClick={onCancel} disabled={uploading} style={styles.cancelBtn}>
          Cancel
        </button>
      </div>
    </div>
  );
}

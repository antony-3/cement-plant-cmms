import { useState, useEffect } from 'react';
import axios from 'axios';
import { styles } from './dashboardStyles';
import AssigneePicker from './AssigneePicker';
import { serializePhotoUrls, uploadPhotos } from './photoUtils';

const API_URL = import.meta.env.VITE_API_URL || 'https://hidden-lab-4c97cement-api-proxy.anthonymaswan.workers.dev';

export default function TaskEditForm({ task, user, onSaved, onCancel }) {
  const isPlanned = task.task_type === 'PLANNED';
  const isPendingPlanned = isPlanned && task.status === 'PENDING';
  const isCompletedPlanned = isPlanned && task.status === 'COMPLETED';

  const initialAssignees = Array.isArray(task.assigned_ids)
    ? task.assigned_ids.map((id) => id.trim().toUpperCase())
    : (task.assigned_to || '')
        .split(',')
        .map((id) => id.trim().toUpperCase())
        .filter(Boolean);

  const [editEqName, setEditEqName] = useState(task.equipment_name || '');
  const [editEqCode, setEditEqCode] = useState(
    task.equipment_id || task.equipment_code || ''
  );
  const [editDesc, setEditDesc] = useState(task.description || '');
  const [editRootCause, setEditRootCause] = useState(task.root_cause || '');
  const [editActionTaken, setEditActionTaken] = useState(
    task.action_taken || ''
  );
  const [selectedAssignees, setSelectedAssignees] = useState(initialAssignees);
  const [employees, setEmployees] = useState([]);
  const [photoFiles, setPhotoFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!isPendingPlanned) return;
    axios
      .get(`${API_URL}/employees`)
      .then((res) => {
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.employees || [];
        setEmployees(list);
      })
      .catch(() => setEmployees([]));
  }, [isPendingPlanned]);

  const toggleAssignee = (empNumber) => {
    const normalized = empNumber.trim().toUpperCase();
    setSelectedAssignees((prev) =>
      prev.includes(normalized)
        ? prev.filter((id) => id !== normalized)
        : [...prev, normalized]
    );
  };

  const handleSave = async () => {
    if (!isCompletedPlanned && (!editEqName.trim() || !editDesc.trim())) {
      return alert('Equipment name and description are required.');
    }
    if (isCompletedPlanned && !editActionTaken.trim()) {
      return alert('Please enter the work / action taken.');
    }

    setUploading(true);
    let uploadedPhotoUrl = null;

    try {
      if (!isPendingPlanned && photoFiles.length > 0) {
        const urls = await uploadPhotos(photoFiles);
        uploadedPhotoUrl = serializePhotoUrls(urls);
      }

      const assignedJoined =
        isPendingPlanned && selectedAssignees.length > 0
          ? selectedAssignees.join(',')
          : null;

      await axios.put(`${API_URL}/tasks/${task.task_id}`, {
        equipment_name: isCompletedPlanned ? task.equipment_name : editEqName,
        equipment_code: isCompletedPlanned
          ? task.equipment_id || task.equipment_code || null
          : editEqCode || null,
        description: isCompletedPlanned ? task.description : editDesc,
        root_cause: isPlanned ? null : editRootCause || null,
        action_taken: isPendingPlanned ? null : editActionTaken || null,
        updated_by: user.employee_number,
        photo_url: uploadedPhotoUrl,
        assigned_to: isPendingPlanned ? assignedJoined : undefined,
        assigned_list: isPendingPlanned ? selectedAssignees : undefined,
      });
      onSaved();
    } catch (err) {
      alert(
        err.message || err.response?.data?.detail || 'Failed to update log'
      );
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
      {isCompletedPlanned ? (
        <div
          style={{
            backgroundColor: '#e2e8f0',
            padding: '10px',
            borderRadius: '6px',
            fontSize: '13px',
            color: '#334155',
          }}
        >
          <div
            style={{
              fontWeight: '700',
              color: '#0f172a',
              marginBottom: '4px',
            }}
          >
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
          {isPendingPlanned ? (
            <AssigneePicker
              employees={employees}
              selected={selectedAssignees}
              onToggle={toggleAssignee}
            />
          ) : (
            <textarea
              placeholder="Root Cause"
              value={editRootCause}
              onChange={(e) => setEditRootCause(e.target.value)}
              rows={2}
              style={styles.input}
            />
          )}
        </>
      )}

      {!isPendingPlanned && (
        <>
          <textarea
            placeholder={
              isCompletedPlanned
                ? 'Your Completed Work / Action Taken *'
                : 'Solution / Action Taken'
            }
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
            <label
              style={{ ...styles.label, display: 'block', marginBottom: '4px' }}
            >
              📸 Add More Photos (Optional — {photoFiles.length} added):
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                const picked = Array.from(e.target.files || []);
                if (picked.length > 0) {
                  setPhotoFiles((prev) => [...prev, ...picked]);
                }
                e.target.value = '';
              }}
              style={{ fontSize: '13px', width: '100%' }}
            />
            {photoFiles.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '6px',
                  marginTop: '6px',
                }}
              >
                {photoFiles.map((file, idx) => (
                  <span
                    key={`${file.name}-${idx}`}
                    style={{
                      fontSize: '11px',
                      backgroundColor: '#e0f2fe',
                      color: '#0369a1',
                      padding: '2px 8px',
                      borderRadius: '999px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    {file.name}
                    <button
                      type="button"
                      onClick={() =>
                        setPhotoFiles((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      style={{
                        border: 'none',
                        background: 'none',
                        color: '#dc2626',
                        cursor: 'pointer',
                        padding: 0,
                        fontWeight: '700',
                      }}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          type="button"
          onClick={handleSave}
          disabled={uploading}
          style={styles.resolveBtn}
        >
          {uploading ? '⏳ Uploading...' : '💾 Save Changes'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={uploading}
          style={styles.cancelBtn}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

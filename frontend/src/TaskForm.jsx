import { useState, useEffect } from 'react';
import axios from 'axios';
import { styles } from './dashboardStyles';
import AssigneePicker from './AssigneePicker';
import { serializePhotoUrls, uploadPhotos } from './photoUtils';

const API_URL = import.meta.env.VITE_API_URL || 'https://hidden-lab-4c97cement-api-proxy.anthonymaswan.workers.dev';

export default function TaskForm({ user, onTaskCreated }) {
  const [taskType, setTaskType] = useState('BREAKDOWN');
  const [equipmentName, setEquipmentName] = useState('');
  const [equipmentCode, setEquipmentCode] = useState('');
  const [description, setDescription] = useState('');
  const [rootCause, setRootCause] = useState('');
  const [actionTaken, setActionTaken] = useState('');
  const [isResolved, setIsResolved] = useState(false);
  const [selectedAssignees, setSelectedAssignees] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [photoFiles, setPhotoFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const canAssignPlanned = [
    'HOD',
    'ELECTRICAL ENGINEER',
    'INSTRUMENTATION ENGINEER',
    'ELECTRICAL SUPERVISOR',
    'INSTRUMENTATION SUPERVISOR',
  ].includes(user.role);

  useEffect(() => {
    if (!canAssignPlanned) return;
    axios
      .get(`${API_URL}/employees`)
      .then((res) => {
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.employees || [];
        setEmployees(list);
      })
      .catch(() => setEmployees([]));
  }, [canAssignPlanned]);

  const toggleAssignee = (empNumber) => {
    setSelectedAssignees((prev) =>
      prev.includes(empNumber)
        ? prev.filter((id) => id !== empNumber)
        : [...prev, empNumber]
    );
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (taskType === 'BREAKDOWN' && !isResolved) {
      return alert('Please confirm the breakdown is resolved before logging.');
    }

    setUploading(true);
    let uploadedPhotoUrl = null;

    try {
      if (taskType === 'BREAKDOWN' && photoFiles.length > 0) {
        const urls = await uploadPhotos(photoFiles);
        uploadedPhotoUrl = serializePhotoUrls(urls);
      }

      const assignedJoined =
        taskType === 'PLANNED' && selectedAssignees.length > 0
          ? selectedAssignees.join(',')
          : null;

      await axios.post(`${API_URL}/tasks`, {
        task_type: taskType,
        equipment_name: equipmentName,
        equipment_code: equipmentCode || null,
        equipment_id: equipmentCode || null,
        description,
        root_cause: taskType === 'BREAKDOWN' ? rootCause : null,
        action_taken: taskType === 'BREAKDOWN' ? actionTaken : null,
        assigned_to: assignedJoined,
        assigned_list: taskType === 'PLANNED' ? selectedAssignees : null,
        created_by: user.employee_number,
        photo_url: uploadedPhotoUrl,
      });

      setEquipmentName('');
      setEquipmentCode('');
      setDescription('');
      setRootCause('');
      setActionTaken('');
      setIsResolved(false);
      setSelectedAssignees([]);
      setPhotoFiles([]);
      onTaskCreated();
    } catch (err) {
      alert(err.message || err.response?.data?.detail || 'Failed to log task');
    } finally {
      setUploading(false);
    }
  };

  const blocked = uploading || (taskType === 'BREAKDOWN' && !isResolved);

  return (
    <div style={styles.card}>
      <div style={styles.tabRow}>
        <button
          type="button"
          onClick={() => setTaskType('BREAKDOWN')}
          style={taskType === 'BREAKDOWN' ? styles.activeTabRed : styles.tab}
        >
          🚨 Breakdown Log
        </button>
        {canAssignPlanned && (
          <button
            type="button"
            onClick={() => setTaskType('PLANNED')}
            style={taskType === 'PLANNED' ? styles.activeTabBlue : styles.tab}
          >
            📅 Planned Work
          </button>
        )}
      </div>

      <form onSubmit={handleCreateTask} style={styles.form}>
        <input
          type="text"
          placeholder="Equipment Name (e.g., VRM Main Drive) *"
          value={equipmentName}
          onChange={(e) => setEquipmentName(e.target.value)}
          required
          style={styles.input}
        />
        <input
          type="text"
          placeholder="Equipment Tag / KKS Code (e.g., 416DR01MT01)"
          value={equipmentCode}
          onChange={(e) => setEquipmentCode(e.target.value)}
          style={styles.input}
        />
        <textarea
          placeholder={
            taskType === 'BREAKDOWN'
              ? 'Fault Symptoms / What tripped? *'
              : 'Planned Maintenance Scope / Checklist *'
          }
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          rows={3}
          style={styles.input}
        />

        {taskType === 'BREAKDOWN' ? (
          <div style={styles.breakdownFields}>
            <textarea
              placeholder="Root Cause (What caused the failure?) *"
              value={rootCause}
              onChange={(e) => setRootCause(e.target.value)}
              required
              rows={2}
              style={styles.input}
            />
            <textarea
              placeholder="Solution / Action Taken (How was it fixed?) *"
              value={actionTaken}
              onChange={(e) => setActionTaken(e.target.value)}
              required
              rows={2}
              style={styles.input}
            />
            <div
              style={{
                backgroundColor: '#f8fafc',
                padding: '10px',
                borderRadius: '6px',
                border: '1px dashed #cbd5e1',
              }}
            >
              <label
                style={{
                  ...styles.label,
                  display: 'block',
                  marginBottom: '6px',
                }}
              >
                📸 Attach Fault / Equipment Photos (Optional —{' '}
                {photoFiles.length} added):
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
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '13px',
                fontWeight: '600',
                color: '#0f172a',
                backgroundColor: '#fef9c3',
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid #fde047',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={isResolved}
                onChange={(e) => setIsResolved(e.target.checked)}
                required
                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
              />
              I confirm this fault is fully resolved and tested before logging *
            </label>
          </div>
        ) : (
          <AssigneePicker
            employees={employees}
            selected={selectedAssignees}
            onToggle={toggleAssignee}
          />
        )}

        <button
          type="submit"
          disabled={blocked}
          style={{
            ...styles.submitBtn,
            opacity: blocked ? 0.6 : 1,
            cursor: blocked ? 'not-allowed' : 'pointer',
          }}
        >
          {uploading
            ? '⏳ Uploading & Saving...'
            : taskType === 'BREAKDOWN'
            ? '🚨 Log Resolved Breakdown'
            : '📅 Schedule Planned Task'}
        </button>
      </form>
    </div>
  );
}

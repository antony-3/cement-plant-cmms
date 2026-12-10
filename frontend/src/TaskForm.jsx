import { useState, useEffect } from 'react';
import axios from 'axios';
import { supabase } from './supabaseClient';
import { styles } from './dashboardStyles';

const API_URL = import.meta.env.VITE_API_URL || 'https://workers.dev';

export default function TaskForm({ user, onTaskCreated }) {
  const [taskType, setTaskType] = useState('BREAKDOWN');
  const [equipmentName, setEquipmentName] = useState('');
  const [equipmentCode, setEquipmentCode] = useState('');
  const [description, setDescription] = useState('');
  const [rootCause, setRootCause] = useState('');
  const [actionTaken, setActionTaken] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [employees, setEmployees] = useState([]);

  const [photoFile, setPhotoFile] = useState(null);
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
    const fetchEmployees = async () => {
      try {
        const res = await axios.get(`${API_URL}/employees`);
        const empList = Array.isArray(res.data) ? res.data : res.data?.employees || [];
        setEmployees(empList);
      } catch (err) {
        console.error('Error fetching employees:', err);
        setEmployees([]);
      }
    };
    fetchEmployees();
  }, [canAssignPlanned]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setUploading(true);
    let uploadedPhotoUrl = null;

    try {
      if (taskType === 'BREAKDOWN' && photoFile) {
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

      await axios.post(`${API_URL}/tasks`, {
        task_type: taskType,
        equipment_name: equipmentName,
        equipment_code: equipmentCode || null,
        equipment_id: equipmentCode || null,
        description,
        root_cause: taskType === 'BREAKDOWN' ? rootCause || null : null,
        action_taken: taskType === 'BREAKDOWN' ? actionTaken || null : null,
        assigned_to: taskType === 'PLANNED' ? assignedTo || null : null,
        created_by: user.employee_number,
        photo_url: uploadedPhotoUrl,
      });

      setEquipmentName('');
      setEquipmentCode('');
      setDescription('');
      setRootCause('');
      setActionTaken('');
      setAssignedTo('');
      setPhotoFile(null);
      onTaskCreated();
    } catch (err) {
      alert(err.message || err.response?.data?.detail || 'Failed to log task');
    } finally {
      setUploading(false);
    }
  };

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
              placeholder="Root Cause (Optional if still investigating)"
              value={rootCause}
              onChange={(e) => setRootCause(e.target.value)}
              rows={2}
              style={styles.input}
            />
            <textarea
              placeholder="Solution / Action Taken (Leave blank if still PENDING)"
              value={actionTaken}
              onChange={(e) => setActionTaken(e.target.value)}
              rows={2}
              style={styles.input}
            />
            <div style={{ backgroundColor: '#f8fafc', padding: '10px', borderRadius: '6px', border: '1px dashed #cbd5e1' }}>
              <label style={{ ...styles.label, display: 'block', marginBottom: '6px' }}>
                📸 Attach Fault / Equipment Photo (Optional):
              </label>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                style={{ fontSize: '13px', width: '100%' }}
              />
              {photoFile && (
                <span style={{ fontSize: '12px', color: '#0284c7', display: 'block', marginTop: '4px' }}>
                  Selected: {photoFile.name}
                </span>
              )}
            </div>
          </div>
        ) : (
          <div>
            <label style={styles.label}>Assign Technician / Engineer:</label>
            <select
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              style={{ ...styles.input, marginTop: '4px' }}
            >
              <option value="">-- Unassigned / Open --</option>
              {(employees || []).map((emp) => (
                <option key={emp.employee_number} value={emp.employee_number}>
                  {emp.full_name} ({emp.role})
                </option>
              ))}
            </select>
          </div>
        )}

        <button type="submit" disabled={uploading} style={styles.submitBtn}>
          {uploading
            ? '⏳ Uploading & Saving...'
            : taskType === 'BREAKDOWN'
            ? '🚨 Log Breakdown'
            : '📅 Schedule Planned Task'}
        </button>
      </form>
    </div>
  );
}

import { useState } from 'react';
import axios from 'axios';
import { styles } from './dashboardStyles';

const API_URL = import.meta.env.VITE_API_URL || 'https://hidden-lab-4c97cement-api-proxy.anthonymaswan.workers.dev';



export default function TaskForm({ user, employees, onTaskCreated }) {
  const [taskType, setTaskType] = useState('BREAKDOWN');
  const [equipmentId, setEquipmentId] = useState('');
  const [equipmentName, setEquipmentName] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [isAlreadyFixed, setIsAlreadyFixed] = useState(true);
  const [rootCause, setRootCause] = useState('');
  const [actionTaken, setActionTaken] = useState('');

  const canPlanWork = [
    'HOD',
    'ELECTRICAL ENGINEER',
    'INSTRUMENTATION ENGINEER',
    'ELECTRICAL SUPERVISOR',
    'INSTRUMENTATION SUPERVISOR'
  ].includes(user.role)

  const handleSubmit = async (e) => {
    e.preventDefault();
    const status = taskType === 'BREAKDOWN' && isAlreadyFixed ? 'COMPLETED' : 'PENDING';

    try {
      await axios.post(`${API_URL}/tasks`, {
        task_type: taskType,
        equipment_id: equipmentId || null,
        equipment_name: equipmentName,
        description,
        assigned_to: assignedTo || user.employee_number,
        created_by: user.employee_number,
        status,
        root_cause: status === 'COMPLETED' ? rootCause : null,
        action_taken: status === 'COMPLETED' ? actionTaken : null,
      });

      setEquipmentId('');
      setEquipmentName('');
      setDescription('');
      setRootCause('');
      setActionTaken('');
      onTaskCreated();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to log task');
    }
  };

  return (
    <section style={styles.card}>
      <h3 style={{ marginTop: 0 }}>➕ Log Activity</h3>
      {canPlanWork && (
      <div style={styles.tabRow}>
        <button
          type="button"
          onClick={() => setTaskType('BREAKDOWN')}
          style={taskType === 'BREAKDOWN' ? styles.activeTabRed : styles.tab}
        >
          🚨 Breakdown Log
        </button>
        <button
          type="button"
          onClick={() => setTaskType('PLANNED')}
          style={taskType === 'PLANNED' ? styles.activeTabBlue : styles.tab}
        >
          📅 Planned Work
        </button>
      </div>
      )}

      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          type="text"
          placeholder="Equipment Tag ID (e.g. 416FA01MT01)"
          value={equipmentId}
          onChange={(e) => setEquipmentId(e.target.value)}
          style={styles.input}
        />
        <input
          type="text"
          placeholder="Equipment Name (e.g. Cement Mill 1 Fan) *"
          value={equipmentName}
          onChange={(e) => setEquipmentName(e.target.value)}
          required
          style={styles.input}
        />
        <textarea
          placeholder={
            taskType === 'BREAKDOWN'
              ? 'Describe the fault / alarm symptoms *'
              : 'Describe the planned maintenance work *'
          }
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          rows={3}
          style={styles.input}
        />

        {taskType === 'PLANNED' && (
        <>
        <label style={styles.label}>Assign To (Optional):</label>
        <select
          value={assignedTo}
          onChange={(e) => setAssignedTo(e.target.value)}
          style={styles.input}
        >
          <option value="">-- Self / Unassigned --</option>
          {employees.map((emp) => (
            <option key={emp.employee_number} value={emp.employee_number}>
              {emp.full_name} ({emp.role})
            </option>
          ))}
        </select>
        </>
        )}

        {taskType === 'BREAKDOWN' && (
          <div style={styles.breakdownFields}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
              <input
                type="checkbox"
                checked={isAlreadyFixed}
                onChange={(e) => setIsAlreadyFixed(e.target.checked)}
              />
              <strong>Already resolved? (Log Root Cause & Fix now)</strong>
            </label>

            {isAlreadyFixed && (
              <>
                <textarea
                  placeholder="Root Cause (Why did it fail?)"
                  value={rootCause}
                  onChange={(e) => setRootCause(e.target.value)}
                  rows={2}
                  style={styles.input}
                />
                <textarea
                  placeholder="Action Taken (How did you solve it?) *"
                  value={actionTaken}
                  onChange={(e) => setActionTaken(e.target.value)}
                  required={isAlreadyFixed}
                  rows={2}
                  style={styles.input}
                />
              </>
            )}
          </div>
        )}

        <button type="submit" style={styles.submitBtn}>
          Save to Database
        </button>
      </form>
    </section>
  );
}

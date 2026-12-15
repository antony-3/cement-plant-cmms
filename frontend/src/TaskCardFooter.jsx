import { useState } from 'react';
import axios from 'axios';
import { styles } from './dashboardStyles';
import TaskCompleteBox from './TaskCompleteBox';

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

export default function TaskCardFooter({
  task,
  user,
  isLeader,
  editing,
  onStartEdit,
  onRefresh,
}) {
  const [completing, setCompleting] = useState(false);

  const currentEmp = (user.employee_number || '').trim().toUpperCase();
  const creatorEmp = (task.created_by || '').trim().toUpperCase();

  const assignedIds = Array.isArray(task.assigned_ids)
    ? task.assigned_ids.map((id) => id.trim().toUpperCase())
    : (task.assigned_to || '')
        .split(',')
        .map((id) => id.trim().toUpperCase())
        .filter(Boolean);

  const assignedList =
    Array.isArray(task.assigned_names) && task.assigned_names.length > 0
      ? task.assigned_names
      : (task.assigned_name || task.assigned_to || '')
          .split(',')
          .map((name) => name.trim())
          .filter(Boolean);

  const isAssignedUser = assignedIds.includes(currentEmp);

  const canCompleteTask = () => {
    if (task.status !== 'PENDING' || task.task_type !== 'PLANNED') return false;
    return assignedIds.length > 0 ? isAssignedUser : true;
  };

  const canEditScheduledPlanned = () =>
    isLeader &&
    task.task_type === 'PLANNED' &&
    task.status === 'PENDING' &&
    Boolean(creatorEmp) &&
    creatorEmp === currentEmp;

  const canEditLog = () => {
    if (canEditScheduledPlanned()) return true;

    const isBreakdown = task.task_type === 'BREAKDOWN';
    const isDonePlanned =
      task.task_type === 'PLANNED' && task.status === 'COMPLETED';
    if (!isBreakdown && !isDonePlanned) return false;

    const isOwner = isBreakdown ? creatorEmp === currentEmp : isAssignedUser;
    if (!isOwner) return false;

    const refTime = task.resolved_at || task.completed_at || task.created_at;
    if (!refTime) return true;
    const hoursOld =
      (Date.now() - new Date(refTime).getTime()) / (1000 * 60 * 60);
    return hoursOld <= 24;
  };

  const handleDeletePlanned = async () => {
    if (
      !window.confirm(
        `Cancel and delete planned task for "${task.equipment_name}"?`
      )
    ) {
      return;
    }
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

  const namePillStyle = {
    backgroundColor: '#f1f5f9',
    color: '#0f172a',
    border: '1px solid #cbd5e1',
    borderRadius: '999px',
    padding: '2px 8px',
    fontSize: '11px',
    fontWeight: '600',
  };

  const donePillStyle = {
    ...namePillStyle,
    backgroundColor: '#dcfce7',
    color: '#166534',
    border: '1px solid #86efac',
  };

  const rowStyle = {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-start',
    columnGap: '6px',
    rowGap: '4px',
    width: '100%',
  };

  const labelColStyle = {
    color: '#64748b',
    whiteSpace: 'nowrap',
    margin: 0,
    padding: 0,
  };


  return (
    <>
      <div
        style={{
          ...styles.metaLine,
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'flex-start',
          gap: '6px',
        }}
      >
        <div style={rowStyle}>
          <span style={labelColStyle}>Logged by:</span>
          <span style={namePillStyle}>
            {task.creator_name || task.created_by}
          </span>
          {loggedTime && (
            <span style={{ color: '#475569' }}>• 🕒 {loggedTime}</span>
          )}
          {task.updated_by && (
            <span style={{ color: '#0284c7', marginLeft: '2px' }}>
              (Edited by {task.editor_name || task.updated_by})
            </span>
          )}
        </div>

        {task.task_type === 'PLANNED' && assignedList.length > 0 && (
          <div style={rowStyle}>
            <span style={labelColStyle}>Assigned to:</span>
            {assignedList.map((name, idx) => (
              <span key={`${name}-${idx}`} style={namePillStyle}>
                {name}
              </span>
            ))}
          </div>
        )}

        {task.task_type === 'PLANNED' && task.status === 'COMPLETED' && (
          <div style={rowStyle}>
            <span style={{ ...labelColStyle, color: '#15803d' }}>
              Completed by:
            </span>
            <span style={donePillStyle}>
              {task.completed_by_name || task.completed_by || 'Recorded'}
            </span>
            {completedTime && (
              <span style={{ color: '#15803d' }}>• Done: {completedTime}</span>
            )}
          </div>
        )}
      </div>

      {task.status === 'PENDING' &&
        !canCompleteTask() &&
        task.task_type === 'PLANNED' &&
        assignedList.length > 0 && (
          <div
            style={{
              marginTop: '8px',
              fontSize: '12px',
              color: '#64748b',
              fontStyle: 'italic',
            }}
          >
            🔒 Restricted to assigned staff ({assignedList.length})
          </div>
        )}

      <div
        style={{
          marginTop: '10px',
          paddingTop: '8px',
          borderTop: '1px solid #f1f5f9',
          display: 'flex',
          gap: '8px',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'flex-start',
        }}
      >
        {task.status === 'PENDING' && canCompleteTask() && (
          completing ? (
            <TaskCompleteBox
              taskId={task.task_id}
              userEmp={user.employee_number}
              onCompleted={() => {
                setCompleting(false);
                onRefresh();
              }}
              onCancel={() => setCompleting(false)}
            />
          ) : (
            <button
              onClick={() => setCompleting(true)}
              style={styles.resolveBtn}
            >
              ✅ Mark Completed
            </button>
          )
        )}

        {canEditLog() && !editing && !completing && (
          <button
            onClick={onStartEdit}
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
            {canEditScheduledPlanned() ? '✏️ Edit Task' : '✏️ Edit Log'}
          </button>
        )}

        {task.status === 'PENDING' &&
          isLeader &&
          task.task_type === 'PLANNED' &&
          creatorEmp === currentEmp &&
          !completing && (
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
      </div>
    </>
  );
}

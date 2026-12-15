import { useState } from 'react';
import { styles } from './dashboardStyles';
import TaskEditForm from './TaskEditForm';
import TaskCardFooter from './TaskCardFooter';
import { parsePhotoUrls } from './photoUtils';

export default function TaskCard({ task, user, isLeader, onRefresh }) {
  const [editing, setEditing] = useState(false);
  const eqCode = task.equipment_id || task.equipment_code;
  const photos = parsePhotoUrls(task.photo_url);

  return (
    <div
      style={{
        ...styles.taskCard,
        borderLeft:
          task.task_type === 'BREAKDOWN'
            ? '5px solid #dc2626'
            : '5px solid #0284c7',
      }}
    >
      <div style={styles.taskTop}>
        <div>
          <span
            style={
              task.task_type === 'BREAKDOWN'
                ? styles.tagBreakdown
                : styles.tagPlanned
            }
          >
            {task.task_type}
          </span>
          {eqCode && <span style={styles.codeTag}>{eqCode}</span>}
        </div>
        <span
          style={
            task.status === 'COMPLETED'
              ? styles.statusDone
              : styles.statusPending
          }
        >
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
          <h4 style={{ margin: '8px 0 4px 0', color: '#0f172a' }}>
            {task.equipment_name}
          </h4>
          <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#334155' }}>
            {task.description}
          </p>

          {photos.length > 0 && (
            <div style={{ margin: '8px 0 10px 0' }}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                {photos.map((url, idx) => (
                  <a
                    key={`${url}-${idx}`}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: 'inline-block' }}
                  >
                    <img
                      src={url}
                      alt={`${task.equipment_name} photo ${idx + 1}`}
                      style={{
                        width: photos.length === 1 ? 'auto' : '116px',
                        height: photos.length === 1 ? 'auto' : '116px',
                        maxWidth: photos.length === 1 ? '280px' : '116px',
                        maxHeight: '200px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        objectFit: 'cover',
                        cursor: 'pointer',
                        display: 'block',
                      }}
                    />
                  </a>
                ))}
              </div>
              <span
                style={{
                  display: 'block',
                  fontSize: '11px',
                  color: '#64748b',
                  marginTop: '4px',
                }}
              >
                🔍 Tap any image ({photos.length}) to open full resolution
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

      <TaskCardFooter
        task={task}
        user={user}
        isLeader={isLeader}
        editing={editing}
        onStartEdit={() => setEditing(true)}
        onRefresh={onRefresh}
      />
    </div>
  );
}

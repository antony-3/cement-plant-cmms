import { styles } from './dashboardStyles';

export default function AssigneePicker({ employees, selected, onToggle }) {
  return (
    <div>
      <label style={styles.label}>
        Assign Technicians / Engineers ({selected.length} selected):
      </label>
      <div
        style={{
          marginTop: '6px',
          maxHeight: '165px',
          overflowY: 'auto',
          border: '1px solid #cbd5e1',
          borderRadius: '6px',
          padding: '8px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          backgroundColor: '#f8fafc',
        }}
      >
        {(employees || []).map((emp) => (
          <label
            key={emp.employee_number}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
              color: '#0f172a',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={selected.includes(emp.employee_number)}
              onChange={() => onToggle(emp.employee_number)}
            />
            <span>
              {emp.full_name} <span style={{ color: '#64748b' }}>({emp.role})</span>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

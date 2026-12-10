import { styles } from './dashboardStyles';

export default function SopCard({ sop, canEdit, onEdit, onDelete }) {
  return (
    <div
      style={{
        ...styles.card,
        borderTop: '5px solid #0284c7',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        wordBreak: 'break-word',
      }}
    >
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '6px',
            marginBottom: '8px',
          }}
        >
          <span style={styles.tagPlanned}>{sop.category}</span>
          <span style={{ fontSize: '12px', color: '#64748b' }}>SOP #{sop.sop_id}</span>
        </div>

        <h3 style={{ margin: '0 0 8px 0', color: '#0f172a' }}>{sop.title}</h3>
        <p style={{ fontSize: '14px', color: '#334155', margin: '0 0 12px 0' }}>
          <strong>Objective:</strong> {sop.objective}
        </p>

        {sop.pre_checks && (
          <div
            style={{
              backgroundColor: '#fef9c3',
              borderLeft: '4px solid #eab308',
              padding: '10px',
              borderRadius: '4px',
              marginBottom: '12px',
              fontSize: '13px',
              whiteSpace: 'pre-line',
              color: '#713f12',
            }}
          >
            <strong>⚠️ Pre-Checks &amp; Safety:</strong>
            <div style={{ marginTop: '4px' }}>{sop.pre_checks.replace(/\\n/g, '\n')}</div>
          </div>
        )}

        <div
          style={{
            backgroundColor: '#f8fafc',
            padding: '12px',
            borderRadius: '6px',
            fontSize: '14px',
            lineHeight: '1.6',
            whiteSpace: 'pre-line',
            color: '#1e293b',
          }}
        >
          <strong>📋 Procedure:</strong>
          <div style={{ marginTop: '6px' }}>{sop.steps.replace(/\\n/g, '\n')}</div>
        </div>
      </div>

      <div
        style={{
          ...styles.metaLine,
          marginTop: '14px',
          paddingTop: '10px',
          borderTop: '1px solid #e2e8f0',
          alignItems: 'center',
        }}
      >
        <span>
          Verified by: <strong>{sop.author_name || sop.created_by}</strong> (
          {sop.author_role || 'Staff'})
        </span>

        {canEdit && (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => onEdit(sop)}
              style={{
                backgroundColor: '#0284c7',
                color: '#fff',
                border: 'none',
                padding: '4px 10px',
                borderRadius: '4px',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              ✏️ Edit
            </button>
            <button
              onClick={() => onDelete(sop.sop_id, sop.title)}
              style={{
                backgroundColor: '#dc2626',
                color: '#fff',
                border: 'none',
                padding: '4px 10px',
                borderRadius: '4px',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              🗑️ Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

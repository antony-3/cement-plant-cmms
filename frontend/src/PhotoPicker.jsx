import { useRef } from 'react';
import { styles } from './dashboardStyles';

export default function PhotoPicker({ label, files, onChange }) {
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);

  const handlePicked = (e) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length > 0) {
      onChange((prev) => [...prev, ...picked]);
    }
    e.target.value = '';
  };

  const btnStyle = {
    flex: 1,
    padding: '8px 10px',
    fontSize: '12px',
    fontWeight: '600',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    cursor: 'pointer',
  };

  return (
    <div
      style={{
        backgroundColor: '#f8fafc',
        padding: '10px',
        borderRadius: '6px',
        border: '1px dashed #cbd5e1',
      }}
    >
      <label style={{ ...styles.label, display: 'block', marginBottom: '6px' }}>
        {label} ({files.length} added):
      </label>

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handlePicked}
        style={{ display: 'none' }}
      />
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handlePicked}
        style={{ display: 'none' }}
      />

      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          type="button"
          onClick={() => cameraRef.current?.click()}
          style={btnStyle}
        >
          📷 Take Photo
        </button>
        <button
          type="button"
          onClick={() => galleryRef.current?.click()}
          style={btnStyle}
        >
          🖼️ Gallery
        </button>
      </div>

      {files.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px',
            marginTop: '6px',
          }}
        >
          {files.map((file, idx) => (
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
                  onChange((prev) => prev.filter((_, i) => i !== idx))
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
  );
}

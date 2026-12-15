import { useState } from 'react';
import axios from 'axios';
import { styles } from './dashboardStyles';
import { serializePhotoUrls, uploadPhotos } from './photoUtils';

const API_URL =
  import.meta.env.VITE_API_URL ||
  'https://hidden-lab-4c97cement-api-proxy.anthonymaswan.workers.dev';

export default function TaskCompleteBox({
  taskId,
  userEmp,
  onCompleted,
  onCancel,
}) {
  const [actionNotes, setActionNotes] = useState('');
  const [photoFiles, setPhotoFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const handleComplete = async () => {
    if (!actionNotes.trim()) {
      return alert('Please enter the work/solution done.');
    }
    setUploading(true);

    try {
      const urls = photoFiles.length > 0 ? await uploadPhotos(photoFiles) : [];
      await axios.put(`${API_URL}/tasks/${taskId}/complete`, {
        action_taken: actionNotes,
        completed_by: userEmp,
        photo_url: serializePhotoUrls(urls),
      });
      onCompleted();
    } catch (err) {
      alert(
        err.message || err.response?.data?.detail || 'Failed to complete task'
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ ...styles.completeBox, width: '100%' }}>
      <input
        type="text"
        placeholder="Enter work done / solution..."
        value={actionNotes}
        onChange={(e) => setActionNotes(e.target.value)}
        style={styles.input}
      />
      <div
        style={{
          backgroundColor: '#f8fafc',
          padding: '8px',
          borderRadius: '6px',
          border: '1px dashed #cbd5e1',
        }}
      >
        <label style={{ ...styles.label, display: 'block', marginBottom: '4px' }}>
          📸 Attach Photos (Optional — {photoFiles.length} added):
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
                    setPhotoFiles((prev) => prev.filter((_, i) => i !== idx))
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
      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          onClick={handleComplete}
          disabled={uploading}
          style={styles.resolveBtn}
        >
          {uploading ? '⏳ Uploading...' : 'Confirm Done'}
        </button>
        <button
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

import { useState } from 'react';
import axios from 'axios';
import { styles } from './dashboardStyles';
import { serializePhotoUrls, uploadPhotos } from './photoUtils';
import PhotoPicker from './PhotoPicker';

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
      <PhotoPicker
        label="📸 Attach Photos (Optional)"
        files={photoFiles}
        onChange={setPhotoFiles}
        />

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

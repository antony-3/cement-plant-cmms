import { useState } from 'react';
import axios from 'axios';
import { supabase } from './supabaseClient';
import { styles } from './dashboardStyles';

const API_URL = import.meta.env.VITE_API_URL || 'https://hidden-lab-4c97cement-api-proxy.anthonymaswan.workers.dev';

export default function TaskCompleteBox({ taskId, userEmp, onCompleted, onCancel }) {
  const [actionNotes, setActionNotes] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleComplete = async () => {
    if (!actionNotes.trim()) return alert('Please enter the work/solution done.');
    setUploading(true);
    let uploadedPhotoUrl = null;

    try {
      if (photoFile) {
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

      await axios.put(`${API_URL}/tasks/${taskId}/complete`, {
        action_taken: actionNotes,
        completed_by: userEmp,
        photo_url: uploadedPhotoUrl,
      });
      onCompleted();
    } catch (err) {
      alert(err.message || err.response?.data?.detail || 'Failed to complete task');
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
          📸 Attach Photo (Optional):
        </label>
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
          style={{ fontSize: '13px', width: '100%' }}
        />
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <button onClick={handleComplete} disabled={uploading} style={styles.resolveBtn}>
          {uploading ? '⏳ Uploading...' : 'Confirm Done'}
        </button>
        <button onClick={onCancel} disabled={uploading} style={styles.cancelBtn}>
          Cancel
        </button>
      </div>
    </div>
  );
}

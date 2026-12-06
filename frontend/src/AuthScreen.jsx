import { useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';


export default function AuthScreen({ onLoginSuccess }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [employeeNumber, setEmployeeNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = isRegistering ? '/register' : '/login';

    try {
      const response = await axios.post(`${API_URL}${endpoint}`, {
        employee_number: employeeNumber,
        password: password,
      });

      // Pass the logged-in employee data (name, role, emp #) up to App.jsx
      onLoginSuccess(response.data);
    } catch (err) {
      // Display the exact error message sent from your FastAPI backend
      setError(err.response?.data?.detail || 'Could not connect to server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
      <div style={styles.deptBadge}>⚡ ELECTRICAL & INSTRUMENTATION DEPT</div>
        <h2 style={styles.title}>🏭 Plant Maintenance Hub</h2>
        <p style={styles.subtitle}>
          {isRegistering
            ? 'Claim your whitelisted department account'
            : 'Sign in with your Employee Number'}
        </p>

        {error && <div style={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>Employee Number</label>
          <input
            type="text"
            placeholder="e.g., EMP-101"
            value={employeeNumber}
            onChange={(e) => setEmployeeNumber(e.target.value)}
            required
            style={styles.input}
          />

          <label style={styles.label}>Password</label>
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={styles.input}
          />

          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? 'Please wait...' : isRegistering ? 'Claim Account' : 'Log In'}
          </button>
        </form>

        <p style={styles.toggleText}>
          {isRegistering ? 'Already claimed your account?' : 'First time logging in?'}{' '}
          <span
            onClick={() => {
              setIsRegistering(!isRegistering);
              setError('');
            }}
            style={styles.link}
          >
            {isRegistering ? 'Log In here' : 'Register with Employee #'}
          </span>
        </p>
      </div>
    </div>
  );
}

// Clean industrial styling
const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    width: '100%',
    backgroundColor: '#1e293b',
    backgroundImage: `
      linear-gradient(135deg, #334155 25%, transparent 25%),
      linear-gradient(225deg, #334155 25%, transparent 25%),
      linear-gradient(45deg, #0f172a 25%, transparent 25%),
      linear-gradient(315deg, #0f172a 25%, #1e293b 25%)
    `,
    backgroundPosition: '12px 0, 12px 0, 0 0, 0 0',
    backgroundSize: '24px 24px',
    backgroundRepeat: 'repeat',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    padding: '16px',
  },
  card: {
    backgroundColor: '#ffffff',
    padding: '32px 24px',
    borderRadius: '10px',
    borderTop: '6px solid #eab308',
    boxShadow: '0 10px 25px rgba(0,0,0,0.45)',
    width: '100%',
    maxWidth: '400px',
  },
  deptBadge: {
    backgroundColor: '#fef9c3',
    color: '#854d0e',
    border: '1px solid #fde047',
    fontSize: '12px',
    fontWeight: '800',
    letterSpacing: '0.5px',
    padding: '6px 10px',
    borderRadius: '6px',
    textAlign: 'center',
    marginBottom: '12px',
  },
  title: { margin: '0 0 8px 0', color: '#0f172a', textAlign: 'center' },
  subtitle: { margin: '0 0 24px 0', color: '#64748b', fontSize: '14px', textAlign: 'center' },
  errorBox: {
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
    padding: '10px',
    borderRadius: '6px',
    marginBottom: '16px',
    fontSize: '14px',
  },
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },
  label: { fontSize: '14px', fontWeight: '600', color: '#334155' },
  input: {
    padding: '10px 12px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '16px',
    backgroundColor: '#ffffff',
    color: '#0f172a',
  },
  button: {
    marginTop: '8px',
    padding: '12px',
    backgroundColor: '#0284c7',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  toggleText: { marginTop: '20px', fontSize: '14px', color: '#475569', textAlign: 'center' },
  link: { color: '#0284c7', fontWeight: '600', cursor: 'pointer', textDecoration: 'underline' },
};


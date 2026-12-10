import { useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'https://hidden-lab-4c97cement-api-proxy.anthonymaswan.workers.dev';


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

  const handleDemoLogin = async (demoEmpNumber, demoPassword) => {
    setError('');
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/login`, {
        employee_number: demoEmpNumber,
        password: demoPassword,
      });
      onLoginSuccess(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Demo login failed. Please try again.');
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
        {/* Quick Demo Access for Clients & Recruiters */}
        <div style={styles.demoSection}>
          <p style={styles.demoTitle}>⚡ Instant Demo Access</p>
          <div style={styles.demoRow}>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoLogin('EMP-120', 'Tech@Plant120')}
              style={styles.demoBtnTech}
            >
              🔧 Log in as Technician
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDemoLogin('EMP-121', 'HOD@Plant121')}
              style={styles.demoBtnHod}
            >
              👔 Log in as HOD
            </button>
          </div>
        </div>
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
    backgroundColor: '#e2e8f0',
    backgroundImage: "url('/checkered_plate.jpeg')",
    backgroundRepeat: 'repeat',
    backgroundSize: '250px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    padding: '16px',
  },
  card: {
    backgroundColor: '#ffffff',
    padding: '32px 24px',
    borderRadius: '10px',
    border: '1px solid #cbd5e1',
    borderTop: '6px solid #eab308',
    boxShadow: '0 14px 30px rgba(15, 23, 42, 0.28)',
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
  
  demoSection: {
    marginTop: '20px',
    paddingTop: '16px',
    borderTop: '1px dashed #cbd5e1',
  },
  demoTitle: {
    margin: '0 0 10px 0',
    fontSize: '12px',
    fontWeight: '700',
    color: '#64748b',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  demoRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  demoBtnTech: {
    padding: '10px',
    backgroundColor: '#f1f5f9',
    color: '#0f172a',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  demoBtnHod: {
    padding: '10px',
    backgroundColor: '#fef9c3',
    color: '#854d0e',
    border: '1px solid #fde047',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
  },

};


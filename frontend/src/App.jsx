import { useState } from 'react';
import AuthScreen from './AuthScreen';
import Dashboard from './Dashboard';

export default function App() {
  // Stores the logged-in user (null means nobody is logged in yet)
  const [user, setUser] = useState(null);

  if (!user) {
    return <AuthScreen onLoginSuccess={(userData) => setUser(userData)} />;
  }

  return <Dashboard user={user} onLogout={() => setUser(null)} />;
}

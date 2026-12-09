import { createContext, useContext, useMemo, useState } from 'react';
import api from '../services/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('fraudshield_user')); } catch { return null; }
  });
  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('fraudshield_token', data.data.token);
    localStorage.setItem('fraudshield_user', JSON.stringify(data.data.user));
    setUser(data.data.user);
  }
  function logout() { localStorage.removeItem('fraudshield_token'); localStorage.removeItem('fraudshield_user'); setUser(null); }
  const value = useMemo(() => ({ user, login, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);

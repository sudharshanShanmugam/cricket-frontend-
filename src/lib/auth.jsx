import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setUnauthorizedHandler, tokenStore } from './api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => tokenStore.get());

  const logout = useCallback(() => {
    tokenStore.set(null);
    setToken(null);
  }, []);

  const login = useCallback(async (adminId, password) => {
    const data = await api('/auth/login', { method: 'POST', body: { adminId, password } });
    tokenStore.set(data.token);
    setToken(data.token);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, [logout]);

  const value = useMemo(() => ({ isAdmin: Boolean(token), login, logout }), [token, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

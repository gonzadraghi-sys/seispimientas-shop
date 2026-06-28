import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { shopApi } from '../services/api';
import * as oauth from '../services/oauth';

const AuthContext = createContext(null);
const KEYS = { access: 'shop_accessToken', refresh: 'shop_refreshToken' };

export function AuthProvider({ children }) {
  const [cliente, setCliente] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(KEYS.access);
    if (!token) { setLoading(false); return; }
    (async () => {
      try {
        const res = await shopApi.clientes.me();
        setCliente(res.data);
      } catch { localStorage.removeItem(KEYS.access); localStorage.removeItem(KEYS.refresh); }
      finally { setLoading(false); }
    })();
  }, []);

  const login = useCallback(async (email, password) => {
    let res;

    // Intentar OAuth 2.0 primero
    try {
      res = await oauth.login(email, password);
    } catch (oauthErr) {
      // Fallback a login legacy
      try {
        res = await shopApi.auth.login({ email, password });
      } catch (legacyErr) {
        throw legacyErr;
      }
    }

    const { cliente: c, accessToken, refreshToken } = res.data;
    localStorage.setItem(KEYS.access, accessToken);
    localStorage.setItem(KEYS.refresh, refreshToken);
    setCliente(c);
    return c;
  }, []);

  const registro = useCallback(async (data) => {
    const res = await shopApi.auth.registro(data);
    const { cliente: c, accessToken, refreshToken } = res.data;
    localStorage.setItem(KEYS.access, accessToken);
    localStorage.setItem(KEYS.refresh, refreshToken);
    setCliente(c);
    return c;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(KEYS.access);
    localStorage.removeItem(KEYS.refresh);
    setCliente(null);
  }, []);

  return (
    <AuthContext.Provider value={{ cliente, loading, login, registro, logout, setCliente }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}

import React from 'react';
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

const KEYS = {
  access:  'shop_accessToken',
  refresh: 'shop_refreshToken',
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(KEYS.access);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing = false;
let queue = [];
const processQueue = (error, token = null) => {
  queue.forEach(p => error ? p.reject(error) : p.resolve(token));
  queue = [];
};

api.interceptors.response.use(
  res => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      if (refreshing) {
        return new Promise((resolve, reject) => queue.push({ resolve, reject }))
          .then(token => { original.headers.Authorization = `Bearer ${token}`; return api(original); });
      }
      original._retry = true;
      refreshing = true;
      try {
        const refreshToken = localStorage.getItem(KEYS.refresh);
        if (!refreshToken) throw new Error('Sin refresh token');
        let accessToken;
        try {
          const oauthRes = await axios.post('/oauth2/token', {
            grant_type: 'refresh_token',
            refresh_token: refreshToken,
            client_id: 'seispimientas-shop',
          });
          accessToken = oauthRes.data.access_token;
          if (oauthRes.data.refresh_token) {
            localStorage.setItem(KEYS.refresh, oauthRes.data.refresh_token);
          }
        } catch (_) {
          const legacyRes = await axios.post('/api/shop/auth/refresh', { refreshToken });
          accessToken = legacyRes.data.accessToken;
        }
        localStorage.setItem(KEYS.access, accessToken);
        api.defaults.headers.Authorization = `Bearer ${accessToken}`;
        processQueue(null, accessToken);
        original.headers.Authorization = `Bearer ${accessToken}`;
        return api(original);
      } catch (err) {
        processQueue(err, null);
        localStorage.removeItem(KEYS.access);
        localStorage.removeItem(KEYS.refresh);
        return Promise.reject(err);
      } finally {
        refreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

export const shopApi = {
  productos: {
    listar:     (params) => api.get('/shop/productos', { params }),
    obtener:    (id, params) => api.get(`/shop/productos/${id}`, { params }),
  },
  categorias: {
    listar:     ()       => api.get('/shop/categorias'),
  },
  datosBancarios: {
    obtener:    ()       => api.get('/shop/datos-bancarios'),
  },
  listas: {
    obtenerPorTipo: (tipo) => api.get('/shop/lista-por-tipo', { params: { tipo } }),
  },
  auth: {
    registro:           (data)   => api.post('/shop/auth/registro', data),
    login:              (data)   => api.post('/shop/auth/login', data),
    refresh:            (data)   => api.post('/shop/auth/refresh', data),
    olvidePassword:     (data)   => api.post('/shop/auth/olvide-password', data),
    restablecerPassword:(data)   => api.post('/shop/auth/restablecer-password', data),
  },
  clientes: {
    me:         ()       => api.get('/shop/clientes/me'),
    actualizar: (data)   => api.put('/shop/clientes/me', data),
  },
  pedidos: {
    crear:          (data) => api.post('/shop/pedidos', data),
    crearGuest:     (data) => api.post('/shop/pedidos/guest', data),
    listar:         ()     => api.get('/shop/pedidos'),
    obtener:        (id)   => api.get(`/shop/pedidos/${id}`),
  },
  mercadopago: {
    crearPreferencia: (data) => api.post('/shop/mercadopago/crear-preferencia', data),
  },
};

export default api;

// src/services/oauth.js — Cliente OAuth 2.0 con PKCE para Shop E-commerce
const crypto = window.crypto;

function generateCodeVerifier() {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return btoa(String.fromCharCode(...array))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function generateCodeChallenge(verifier) {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Login con OAuth 2.0 + PKCE para clientes del shop
 */
export async function login(username, password, clientId = 'seispimientas-shop', redirectUri = window.location.origin + '/callback') {
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = await generateCodeChallenge(codeVerifier);

  const authRes = await fetch('/oauth2/authorize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      redirect_uri: redirectUri,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
      username,
      password,
    }),
  });

  if (!authRes.ok) {
    const err = await authRes.json();
    throw { response: { data: { error: err.error_description || err.error || 'Error de autenticación' } } };
  }

  const authData = await authRes.json();

  const tokenRes = await fetch('/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'authorization_code',
      code: authData.code,
      code_verifier: codeVerifier,
      redirect_uri: redirectUri,
      client_id: clientId,
    }),
  });

  if (!tokenRes.ok) {
    const err = await tokenRes.json();
    throw { response: { data: { error: err.error_description || err.error || 'Error al obtener token' } } };
  }

  const tokenData = await tokenRes.json();

  return {
    data: {
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      cliente: await fetchCliente(tokenData.access_token),
    },
  };
}

async function fetchCliente(accessToken) {
  const res = await fetch('/api/shop/clientes/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return null;
  return res.json();
}

export async function refresh(refreshToken, clientId = 'seispimientas-shop') {
  const res = await fetch('/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: clientId,
    }),
  });
  if (!res.ok) throw new Error('Error al refrescar token');
  return res.json();
}

export { generateCodeVerifier, generateCodeChallenge };

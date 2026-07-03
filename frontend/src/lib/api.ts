export const BACKEND_URL = '';

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const url = `${BACKEND_URL}${endpoint}`;
  
  // Enforce sharing credentials/cookies for authorization
  options.credentials = 'include';
  
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  options.headers = headers;

  let res: Response;
  try {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 15000); // 15 seconds timeout
    options.signal = controller.signal;

    res = await fetch(url, options);
    clearTimeout(id);
  } catch (err: any) {
    if (err.name === 'AbortError') {
      throw new Error('Unable to connect to server.');
    }
    // Network or connection error (e.g. server down, DNS error)
    throw new Error('Server unavailable.');
  }

  if (!res.ok) {
    let errMsg = 'Unable to connect to server.';
    if (res.status === 401 || res.status === 400 || res.status === 403) {
      try {
        const data = await res.json();
        errMsg = data.error || 'Invalid email or password.';
      } catch (_) {
        errMsg = 'Invalid email or password.';
      }
    } else if (res.status >= 500) {
      errMsg = 'Server unavailable.';
    } else {
      try {
        const data = await res.json();
        errMsg = data.error || `Error: ${res.status}`;
      } catch (_) {
        errMsg = `Error: ${res.status}`;
      }
    }
    
    // Convert generic backend "Invalid credentials" error to user requirement
    if (errMsg === 'Invalid credentials' || errMsg === 'Invalid password') {
      errMsg = 'Invalid email or password.';
    }
    
    throw new Error(errMsg);
  }

  try {
    return await res.json();
  } catch (_) {
    return null;
  }
}

(function () {
  // Keep access token strictly in memory — never in localStorage or sessionStorage.
  let accessToken = null;
  let refreshPromise = null;

  const getCookie = (name) => {
    const prefix = `${name}=`;
    for (const part of document.cookie.split(';')) {
      const trimmed = part.trim();
      if (trimmed.startsWith(prefix)) {
        try {
          return decodeURIComponent(trimmed.slice(prefix.length));
        } catch {
          return null;
        }
      }
    }
    return null;
  };

  const setAccessToken = (token) => {
    accessToken = typeof token === 'string' && token ? token : null;
  };

  const getAccessToken = () => accessToken;

  const clearAccessToken = () => {
    accessToken = null;
  };

  const parseTokenExp = (token) => {
    if (!token) return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    try {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64));
      return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
    } catch {
      return null;
    }
  };

  const getCsrfHeaders = () => {
    const csrfToken = getCookie('csrfToken');
    return csrfToken ? { 'X-CSRF-Token': csrfToken } : {};
  };

  const refreshAccessToken = async () => {
    if (refreshPromise) return refreshPromise;

    refreshPromise = (async () => {
      try {
        const response = await fetch('/refresh', {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            Accept: 'application/json',
            ...getCsrfHeaders(),
          },
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok || !data.accessToken) {
          clearAccessToken();
          return { ok: false, status: response.status, data };
        }

        setAccessToken(data.accessToken);
        return { ok: true, status: response.status, data };
      } catch (error) {
        return {
          ok: false,
          status: 0,
          data: { error: 'Network error while refreshing session.' },
        };
      } finally {
        refreshPromise = null;
      }
    })();

    return refreshPromise;
  };

  const authFetch = async (url, options = {}) => {
    const performRequest = () => {
      const headers = new Headers(options.headers || {});
      headers.set('Accept', 'application/json');
      if (accessToken) {
        headers.set('Authorization', `Bearer ${accessToken}`);
      }
      return fetch(url, {
        ...options,
        credentials: 'same-origin',
        headers,
      });
    };

    if (!accessToken) {
      const refreshed = await refreshAccessToken();
      if (!refreshed.ok) {
        return new Response(JSON.stringify(refreshed.data), {
          status: refreshed.status || 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    let response = await performRequest();

    if (response.status === 401) {
      const refreshed = await refreshAccessToken();
      if (!refreshed.ok) {
        return response;
      }
      response = await performRequest();
    }

    return response;
  };

  const logout = async () => {
    try {
      const response = await fetch('/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          Accept: 'application/json',
          ...getCsrfHeaders(),
        },
      });
      const data = await response.json().catch(() => ({}));
      clearAccessToken();
      return { ok: response.ok, status: response.status, data };
    } catch {
      clearAccessToken();
      return {
        ok: false,
        status: 0,
        data: { error: 'Network error while logging out.' },
      };
    }
  };

  window.AuthClient = {
    setAccessToken,
    getAccessToken,
    clearAccessToken,
    parseTokenExp,
    refreshAccessToken,
    authFetch,
    logout,
  };
})();

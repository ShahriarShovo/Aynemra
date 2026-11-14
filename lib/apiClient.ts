// lib/apiClient.ts
// Professional API client with JWT auth, token refresh, and ngrok support.

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/';

// Tokens storage keys
const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

function getToken(key: string): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(key);
}

function setToken(key: string, value: string): void {
  if (typeof window !== 'undefined') localStorage.setItem(key, value);
}

const LOGOUT_ENDPOINT = 'accounts/logout/';
const LOGOUT_TIMEOUT_MS = 2500;

function clearTokens(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem('user_role');
    localStorage.removeItem('user_full_name');
    localStorage.removeItem('user_email');   
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('userRole');
    document.cookie =
      'auth_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
    window.dispatchEvent(new Event('auth-change'));
  }
}

// Guards against double-click / two-tab races.
let _logoutInFlight: Promise<void> | null = null;

/**
 * Attempts a silent token refresh using the stored refresh token.
 * Returns the new access token on success, or null on failure.
 */
async function silentRefresh(): Promise<string | null> {
  const refreshToken = getToken(REFRESH_TOKEN_KEY);
  if (!refreshToken) return null;

  try {
    const cleanBase = BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`;
    const response = await fetch(`${cleanBase}accounts/token/refresh/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Required to bypass the ngrok browser warning interstitial
        // 'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify({ refresh: refreshToken }),
    });

    if (!response.ok) {
      clearTokens();
      return null;
    }

    const data = await response.json();
    if (data.access) {
      setToken(ACCESS_TOKEN_KEY, data.access);
      return data.access;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Core fetch wrapper.
 * - Auto-attaches Bearer token from localStorage
 * - Bypasses ngrok browser warning with required header
 * - Attempts silent token refresh on 401
 * - Provides structured error messages from the Django backend
 */
export async function fetchClient<T>(
  endpoint: string,
  options: RequestInit = {},
  skipRefresh = false,
  autoRedirectOn401 = true
): Promise<T> {
  // Normalize the endpoint — remove leading slash to avoid double slashes
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  const cleanBase = BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`;
  const url = `${cleanBase}${cleanEndpoint}`;

  const headers = new Headers(options.headers);

  // Set JSON content type unless sending FormData
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  // REQUIRED: Skip the ngrok browser warning page that blocks API responses
  // headers.set('ngrok-skip-browser-warning', 'true');

  // Attach JWT access token if available
  const token = getToken(ACCESS_TOKEN_KEY);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  try {
    const response = await fetch(url, { ...options, headers });

    // Handle 204 No Content (e.g., change_password success)
    if (response.status === 204) return {} as T;

    // On 401 Unauthorized, attempt a silent token refresh once
    if (response.status === 401 && !skipRefresh) {
      const newAccessToken = await silentRefresh();
      if (newAccessToken) {
        // Retry the original request with the new token
        headers.set('Authorization', `Bearer ${newAccessToken}`);
        const retryResponse = await fetch(url, { ...options, headers });
        if (retryResponse.status === 204) return {} as T;
        if (retryResponse.ok) return retryResponse.json() as Promise<T>;
      }
      // Refresh failed — force logout if autoRedirectOn401 is enabled
      clearTokens();
      if (autoRedirectOn401 && typeof window !== 'undefined') {
        window.location.href = '/login';
      }
      throw new Error('Session expired. Please log in again.');
    }

    if (!response.ok) {
      // Parse Django error responses (DRF returns structured JSON errors)
      let errorMessage = `Request failed with status ${response.status}`;
      try {
        const errorData = await response.json();
        // DRF can return errors in multiple shapes
        if (typeof errorData === 'string') {
          errorMessage = errorData;
        } else if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.non_field_errors) {
          errorMessage = Array.isArray(errorData.non_field_errors)
            ? errorData.non_field_errors.join(' ')
            : errorData.non_field_errors;
        } else {
          // Collect field-level errors (e.g., { email: ["Already exists."] })
          const fieldErrors = Object.entries(errorData)
            .map(([field, msgs]) => {
              const msgStr = Array.isArray(msgs) ? msgs.join(', ') : String(msgs);
              return `${field}: ${msgStr}`;
            })
            .join(' | ');
          if (fieldErrors) errorMessage = fieldErrors;
        }
      } catch {
        // Response body was not JSON (e.g., HTML error page)
        errorMessage = `Server error (${response.status}). Please try again.`;
      }
      throw new Error(errorMessage);
    }

    return response.json() as Promise<T>;
  } catch (error: unknown) {
    // Network-level failures (no connection, CORS, etc.)
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new Error('Network error: Cannot reach the server. Please check your connection.');
    }
    throw error;
  }
}

/**
 * Utility to log out the current user — clears tokens and redirects to login.
 */
/**
 * Professional logout:
 *   1. Best-effort POST to revoke the refresh token server-side.
 *   2. Sends the access token (required — endpoint is IsAuthenticated),
 *      retrying once via silentRefresh() if the access token is expired.
 *   3. Guaranteed local cleanup regardless of network/server failure.
 *   4. Redirect to /login (full reload → middleware re-check, state flush).
 *
 * Idempotent & race-safe. Never throws.
 */
export async function logout(): Promise<void> {
  if (_logoutInFlight) return _logoutInFlight;

  _logoutInFlight = (async () => {
    const refreshToken = getToken(REFRESH_TOKEN_KEY);
    const cleanBase = BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`;

    const attemptLogout = (accessToken: string | null): Promise<Response> => {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        // REQUIRED: endpoint is IsAuthenticated, otherwise you get
        // 401 "Authentication credentials were not provided."
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        // 'ngrok-skip-browser-warning': 'true',
      };
      return fetch(`${cleanBase}${LOGOUT_ENDPOINT}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ refresh: refreshToken }),
        keepalive: true,
      });
    };

    if (refreshToken) {
      try {
        const work = (async () => {
          let res = await attemptLogout(getToken(ACCESS_TOKEN_KEY));

          // Access token missing/expired → refresh once, then retry.
          if (res.status === 401) {
            const refreshed = await silentRefresh();
            if (refreshed) {
              res = await attemptLogout(refreshed);
            }
          }
          return res;
        })();

        const timeout = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('logout timeout')), LOGOUT_TIMEOUT_MS)
        );
        await Promise.race([work, timeout]);
      } catch {
        // Best-effort — network down / timeout / server error.
        // We still log out locally below.
      }
    }

    clearTokens();
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  })().finally(() => {
    _logoutInFlight = null;
  });

  return _logoutInFlight;
}

/**
 * Returns true if there's a stored access token (basic session check).
 */
export function isAuthenticated(): boolean {
  return !!getToken(ACCESS_TOKEN_KEY);
}

/**
 * Returns the stored user role, or null if not logged in.
 */
export function getUserRole(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('user_role');
}

/**
 * Returns the stored user full name, or null if not logged in.
 */
export function getUserFullName(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('user_full_name');
}
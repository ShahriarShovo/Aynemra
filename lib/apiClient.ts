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

function isProductionAynemraHost(): boolean {
  if (typeof window === 'undefined') return false;
  const h = window.location.hostname;
  return h === 'aynemra.site' || h.endsWith('.aynemra.site');
}

/**
 * Sets lightweight middleware session cookies on the current host and,
 * in production, across `.aynemra.site` so apex and www share session state.
 */
export function setSessionCookies(role = 'user'): void {
  if (typeof document === 'undefined') return;
  const maxAge = 60 * 60 * 24 * 7;
  const safeRole = encodeURIComponent(role || 'user');
  document.cookie = `auth_session=1; path=/; max-age=${maxAge}; SameSite=Lax`;
  document.cookie = `role_session=${safeRole}; path=/; max-age=${maxAge}; SameSite=Lax`;

  if (isProductionAynemraHost()) {
    document.cookie = `auth_session=1; domain=.aynemra.site; path=/; max-age=${maxAge}; SameSite=Lax; Secure`;
    document.cookie = `role_session=${safeRole}; domain=.aynemra.site; path=/; max-age=${maxAge}; SameSite=Lax; Secure`;
  }
}

/**
 * Re-syncs session cookies if localStorage holds an active access_token
 * while cookies were missing/evicted. Returns true if a token exists.
 */
export function syncSessionCookiesIfAuthed(): boolean {
  if (typeof window === 'undefined') return false;
  const hasAuth = Boolean(localStorage.getItem(ACCESS_TOKEN_KEY) || localStorage.getItem('isLoggedIn') === 'true');
  if (!hasAuth) return false;
  const role = localStorage.getItem('user_role') || 'user';
  setSessionCookies(role);
  return true;
}

function clearTokens(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem('user_role');
    localStorage.removeItem('user_full_name');
    localStorage.removeItem('user_email');
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('userRole');
    localStorage.removeItem('isLoggedIn');
    document.cookie =
      'auth_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
    document.cookie =
      'role_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
    if (isProductionAynemraHost()) {
      document.cookie =
        'auth_session=; domain=.aynemra.site; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
      document.cookie =
        'role_session=; domain=.aynemra.site; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
    }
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
      },
      body: JSON.stringify({ refresh: refreshToken }),
    });

    if (!response.ok) return null;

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
/**
 * Recursively parses and formats Django Rest Framework error responses
 * into clean, user-friendly sentences without "[object Object]" artifacts.
 */
export function formatApiError(data: any): string {
  if (!data) return "An unexpected error occurred.";
  if (typeof data === "string") return data;

  if (Array.isArray(data)) {
    return data
      .map((item) => formatApiError(item))
      .filter(Boolean)
      .join(" ");
  }

  if (typeof data === "object") {
    // If it has 'detail' or 'message' string
    if (typeof data.detail === "string") return data.detail;
    if (typeof data.message === "string") return data.message;

    // Check for nested 'errors' container
    if (data.errors) {
      return formatApiError(data.errors);
    }

    // Check for 'non_field_errors' container
    if (data.non_field_errors) {
      return formatApiError(data.non_field_errors);
    }

    const messages: string[] = [];
    for (const [key, value] of Object.entries(data)) {
      const formatted = formatApiError(value);
      if (!formatted) continue;

      if (["non_field_errors", "detail", "message", "error", "errors"].includes(key)) {
        messages.push(formatted);
      } else {
        const fieldName = key.replace(/_/g, " ");
        const capitalizedField = fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
        messages.push(`${capitalizedField}: ${formatted}`);
      }
    }

    if (messages.length > 0) {
      return messages.join(" ");
    }
  }

  return String(data);
}

async function parseSuccessBody<T>(res: Response): Promise<T> {
  if (res.status === 204) return {} as T;
  const contentType = res.headers.get('content-type') || '';
  const text = await res.text();
  if (!text || !text.trim()) return {} as T;
  if (
    contentType.includes('application/json') ||
    text.trim().startsWith('{') ||
    text.trim().startsWith('[')
  ) {
    try {
      return JSON.parse(text) as T;
    } catch {
      return {} as T;
    }
  }
  return {} as T;
}

export async function fetchClient<T>(
  endpoint: string,
  options: RequestInit = {},
  skipRefresh = false,
  autoRedirectOn401 = false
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

  // Attach JWT access token if available (unless caller passed Authorization: 'none' or custom)
  const token = getToken(ACCESS_TOKEN_KEY);
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  } else if (headers.get('Authorization') === 'none' || headers.get('Authorization') === '') {
    headers.delete('Authorization');
  }

  try {
    const response = await fetch(url, { ...options, headers });

    // Handle 204 No Content (e.g., change_password success)
    if (response.status === 204) return {} as T;

    // On 401 Unauthorized, attempt a silent token refresh once
    if (response.status === 401 && !skipRefresh) {
      const newAccessToken = await silentRefresh();
      if (newAccessToken) {
        headers.set('Authorization', `Bearer ${newAccessToken}`);
        const retryResponse = await fetch(url, { ...options, headers });
        if (retryResponse.ok) return parseSuccessBody<T>(retryResponse);

        // ★ নতুন অংশ — refresh সফল হয়েছে, কিন্তু retry অন্য কারণে fail করেছে
        // (৪০৪/৪০৩/৫০০ ইত্যাদি)। এটা session সমস্যা না, তাই token clear কোরো না।
        if (retryResponse.status !== 401) {
          let errorMessage = `Request failed with status ${retryResponse.status}`;
          try {
            const errorData = await retryResponse.json();
            errorMessage = formatApiError(errorData) || errorMessage;
          } catch {
            // ignore parse failure
          }
          throw new Error(errorMessage);
        }
        // এখনো ৪০১ মানে নতুন token দিয়েও সত্যিকারের auth সমস্যা — নিচে পড়তে দাও
      }
      // সত্যিকারের session expiry — refresh-ই fail করেছে, বা নতুন token দিয়েও ৪০১
      clearTokens();
      window.dispatchEvent(new Event('auth-change'));
      if (autoRedirectOn401) {
        window.dispatchEvent(new CustomEvent('auth-session-expired', { detail: { redirectTo: '/login' } }));
        await new Promise(r => setTimeout(r, 100));
        window.location.href = '/login';
      }
      throw new Error('Session expired. Please log in again.');
    }

    if (!response.ok) {
      let errorMessage = `Request failed with status ${response.status}`;
      try {
        const errorData = await response.json();
        const parsed = formatApiError(errorData);
        if (parsed) {
          errorMessage = parsed;
        }
      } catch {
        errorMessage = `Server error (${response.status}). Please try again.`;
      }
      throw new Error(errorMessage);
    }

    return parseSuccessBody<T>(response);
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

/**
 * Attempts to refresh the JWT access token using the stored refresh token.
 */
export async function refreshAccessToken(): Promise<string | null> {
  return silentRefresh();
}
// lib/apiClient.ts

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/';

export async function fetchClient<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  // Remove leading slash from endpoint if it exists so we don't get double slashes
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint.slice(1) : endpoint;
  const url = `${BASE_URL}${cleanEndpoint}`;

  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  // headers.set('ngrok-skip-browser-warning', 'true');
  
  // Automatically attach the token if we are in the browser and it exists
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('access_token');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  try {
    const response = await fetch(url, { ...options, headers });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || errorData.message || 'API request failed');
    }

    if (response.status === 204) return {} as T;
    return response.json() as Promise<T>;
  } catch (error: any) {
    // If the fetch completely fails (like a CORS error), throw a helpful message
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      throw new Error('Network error or CORS issue. The backend is blocking the request.');
    }
    throw error;
  }
}
import { fetchClient } from './apiClient';

export interface ApiDashboardSummary {
  total_users: number;
  total_revenue: string;
  currency: string;
  successful_payments: number;
  pending_payments: number;
}

export interface ApiRevenueSummary {
  daily_revenue: string;
  monthly_revenue: string;
  total_revenue: string;
  currency: string;
}

export interface ApiAdminUser {
  id: number;
  full_name: string;
  email: string;
  is_active: boolean;
  is_staff: boolean;
}

export interface PaginatedAdminUsers {
  count: number;
  next: string | null;
  previous: string | null;
  results: ApiAdminUser[];
}

export function fetchAdminDashboardSummary(): Promise<ApiDashboardSummary> {
  return fetchClient<ApiDashboardSummary>('admin-panel/dashboard/summary/', {}, false, false);
}

export function fetchAdminRevenueSummary(): Promise<ApiRevenueSummary> {
  return fetchClient<ApiRevenueSummary>('admin-panel/revenue/summary/', {}, false, false);
}

export function fetchAdminUsers(page = 1, pageSize = 10): Promise<PaginatedAdminUsers> {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  });
  return fetchClient<PaginatedAdminUsers>(`admin-panel/users/?${params.toString()}`, {}, false, false);
}

/**
 * Formats decimal currency strings from the admin-panel API cleanly (e.g. "BDT 7,900.00").
 */
export function formatAdminCurrency(amount?: string | number | null, currency = 'BDT'): string {
  const num = typeof amount === 'number' ? amount : parseFloat(String(amount ?? '0'));
  const safeNum = Number.isFinite(num) ? num : 0;
  const formatted = safeNum.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const cur = currency?.trim() || 'BDT';
  return cur.toUpperCase() === 'USD' ? `$${formatted}` : `${cur} ${formatted}`;
}


import type { ReactNode } from 'react';

export type UserRole = 'member' | 'personnel';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
}

export interface SharedProps {
    name: string;
    status: string | null;
    auth: {
        user: AuthUser | null;
    };
    [key: string]: unknown;
}

export interface DashboardNavItem {
    id: string;
    label: string;
    description: string;
    href?: string;
    badge?: string;
    icon: ReactNode;
}

export interface ServicePackageItem {
    id: number;
    name: string;
    package_type: 'membership' | 'coaching';
    description: string | null;
    duration_days: number;
    price_cents: number;
    is_active: boolean;
}

export interface MemberSubscriptionSummary {
    id: number;
    status: 'pending' | 'active' | 'expired';
    package_name: string;
    package_type: string;
    duration_days: number;
    price_cents: number;
    starts_at: string | null;
    ends_at: string | null;
}

export interface ClientRow {
    user_id: number;
    name: string;
    email: string;
    subscription_id: number | null;
    status: 'active' | 'pending' | 'expired' | 'none';
    package_name: string | null;
    package_type: string | null;
    duration_days: number | null;
    starts_at: string | null;
    ends_at: string | null;
}

export interface StatusCounts {
    all: number;
    active: number;
    pending: number;
    expired: number;
}

export interface ClientMonitorFilters {
    search: string;
    status: 'all' | 'active' | 'pending' | 'expired';
}

export function formatPrice(cents: number): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(cents / 100);
}

export function formatDate(iso: string | null): string {
    if (!iso) return '—';
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) return '—';

    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(parsed);
}

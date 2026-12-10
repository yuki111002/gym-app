import type { ReactNode } from 'react';

export type UserRole = 'member' | 'personnel';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
}

export interface FlashPayload {
    id: string;
    success: string | null;
    error: string | null;
    info: string | null;
}

export interface SharedProps {
    name: string;
    status: string | null;
    flash?: FlashPayload | null;
    cart_count: number;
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
    price?: string;
    perks?: string[];
    is_active: boolean;
}

export interface SubscriptionPackageSummary {
    id: number;
    name: string;
    type: string;
    price_cents: number;
    price: string;
    duration_days: number;
    description: string | null;
    perks: string[];
}

export interface MemberSubscriptionSummary {
    id: number;
    status: 'pending' | 'active' | 'expired' | 'cancelled';
    requested_at: string | null;
    package_name: string;
    package_type: string;
    duration_days: number;
    price_cents: number;
    starts_at: string | null;
    ends_at: string | null;
    expires_at: string | null;
    can_cancel: boolean;
    package: SubscriptionPackageSummary;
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

export interface AttendanceLogItem {
    id: number;
    user_id: number;
    status: 'valid' | 'denied_expired';
    checked_in_at: string;
}

export interface PersonnelAttendanceRow {
    id: number;
    user_id: number;
    member_name: string;
    member_email: string;
    status: 'valid' | 'denied_expired';
    checked_in_at: string;
}

export interface AttendanceCounts {
    all: number;
    valid: number;
    denied_expired: number;
}

export interface AppliedAttendanceFilters {
    date: string;
    status: 'all' | 'valid' | 'denied_expired';
}

export interface ProductItem {
    id: number;
    name: string;
    category: 'merch' | 'supplement';
    description: string | null;
    price_cents: number;
    stock: number;
    variant: string | null;
    image_url: string | null;
    is_active: boolean;
}

export interface CategoryCounts {
    all: number;
    merch: number;
    supplement: number;
}

export interface AppliedStoreFilters {
    category: 'all' | 'merch' | 'supplement';
}

export interface CartLineItem {
    product_id: number;
    name: string;
    category: 'merch' | 'supplement';
    variant: string | null;
    unit_price_cents: number;
    quantity: number;
    stock: number;
    line_total_cents: number;
}

export interface OrderLineSummary {
    id: number;
    product_id: number;
    product_name: string;
    variant: string | null;
    quantity: number;
    unit_price_cents: number;
    line_total_cents: number;
}

export interface MemberOrderSummary {
    id: number;
    total_cents: number;
    status: 'pending' | 'paid' | 'picked_up' | 'cancelled';
    created_at: string;
    items: OrderLineSummary[];
}

export interface MemberAttendanceSummary {
    month_count: number;
    total_count: number;
    checked_in_today: boolean;
    last_checked_in_at: string | null;
    recent_dates: string[];
}

export interface MemberRecentOrderItem {
    id: number;
    total_cents: number;
    status: 'pending' | 'paid' | 'picked_up' | 'cancelled';
    item_count: number;
    created_at: string;
}

export interface PersonnelOrderRow {
    id: number;
    user_id: number;
    member_name: string;
    member_email: string;
    total_cents: number;
    status: 'pending' | 'paid' | 'picked_up' | 'cancelled';
    created_at: string;
    items: OrderLineSummary[];
}

export interface OrderStatusCounts {
    all: number;
    pending: number;
    paid: number;
    picked_up: number;
    cancelled: number;
}

export interface AppliedOrderFilters {
    status: 'all' | 'pending' | 'paid' | 'picked_up' | 'cancelled';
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

export function formatDateTime(iso: string): string {
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) return '—';

    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'UTC',
        timeZoneName: 'short',
    }).format(parsed);
}

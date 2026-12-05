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
    badge?: string;
    icon: ReactNode;
}

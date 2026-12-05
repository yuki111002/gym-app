import { usePage } from '@inertiajs/react';
import { useState } from 'react';

import DashboardLayout from '@/layouts/DashboardLayout';
import type { DashboardNavItem, SharedProps } from '@/types/auth';

const personnelNavItems: DashboardNavItem[] = [
    {
        id: 'subscriptions',
        label: 'Client Subscriptions',
        description: 'Review pending membership requests, activate passes, and monitor upcoming expirations.',
        badge: 'Shell',
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5"
                aria-hidden="true"
            >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
        ),
    },
    {
        id: 'attendance',
        label: 'Attendance Logs',
        description: 'Audit front-desk check-ins, expired-pass denials, and daily member foot traffic.',
        badge: 'Shell',
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5"
                aria-hidden="true"
            >
                <path d="M8 2v4" />
                <path d="M16 2v4" />
                <rect width="18" height="18" x="3" y="4" rx="2" />
                <path d="M3 10h18" />
                <path d="m9 16 2 2 4-4" />
            </svg>
        ),
    },
    {
        id: 'orders',
        label: 'Orders',
        description: 'Track pending merchandise and supplement orders through payment and front-desk pickup.',
        badge: 'Shell',
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5"
                aria-hidden="true"
            >
                <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                <rect width="6" height="4" x="9" y="3" rx="1" />
                <path d="M9 12h6" />
                <path d="M9 16h4" />
            </svg>
        ),
    },
    {
        id: 'inventory',
        label: 'Inventory',
        description: 'Manage product stock counts, pricing, variants, and active storefront availability.',
        badge: 'Shell',
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5"
                aria-hidden="true"
            >
                <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                <path d="m3.3 7 8.7 5 8.7-5" />
                <path d="M12 22V12" />
            </svg>
        ),
    },
];

export default function PersonnelDashboard() {
    const { auth } = usePage<SharedProps>().props;
    const [activeSection, setActiveSection] = useState('subscriptions');
    const current = personnelNavItems.find((item) => item.id === activeSection) ?? personnelNavItems[0];

    return (
        <DashboardLayout
            title="Personnel Dashboard"
            portalLabel="Personnel Console"
            homeHref="/personnel/dashboard"
            navItems={personnelNavItems}
            activeSection={activeSection}
            onSelectSection={setActiveSection}
        >
            <section className="rounded-2xl border border-gym-border bg-gym-surface p-6 shadow-lg shadow-black/25">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-widest text-gym-accent uppercase">
                            Operations Console
                        </p>
                        <h2 className="mt-1 font-display text-3xl font-bold tracking-wide text-gym-ink uppercase">
                            {auth.user?.name ?? 'Gym Personnel'}
                        </h2>
                        <p className="mt-1 text-sm text-gym-subtle">{current.description}</p>
                    </div>
                    <span className="inline-flex w-fit items-center gap-2 rounded-full border border-gym-accent/40 bg-gym-accent/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-gym-accent uppercase">
                        <span className="size-2 rounded-full bg-gym-accent" aria-hidden="true" />
                        Personnel Guard Active
                    </span>
                </div>
            </section>

            <section aria-label="Personnel operations modules" className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {personnelNavItems.map((item) => {
                    const isSelected = item.id === activeSection;
                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveSection(item.id)}
                            className={`group flex cursor-pointer flex-col items-start rounded-xl border p-5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary motion-reduce:transition-none ${
                                isSelected
                                    ? 'border-gym-primary bg-gym-card shadow-md shadow-black/20'
                                    : 'border-gym-border bg-gym-surface hover:border-gym-primary/50 hover:bg-gym-card/80'
                            }`}
                        >
                            <div className="flex w-full items-center justify-between gap-3">
                                <span
                                    className={`flex size-10 items-center justify-center rounded-lg ${
                                        isSelected
                                            ? 'bg-gym-primary text-gym-on-primary'
                                            : 'bg-gym-muted text-gym-primary'
                                    }`}
                                >
                                    {item.icon}
                                </span>
                                <span className="rounded-full bg-gym-canvas/70 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-gym-subtle uppercase">
                                    {isSelected ? 'Selected' : 'Operations Shell'}
                                </span>
                            </div>
                            <h3 className="mt-4 font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                                {item.label}
                            </h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-gym-subtle">{item.description}</p>
                        </button>
                    );
                })}
            </section>
        </DashboardLayout>
    );
}

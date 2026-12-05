import { usePage } from '@inertiajs/react';
import { useState } from 'react';

import DashboardLayout from '@/layouts/DashboardLayout';
import type { DashboardNavItem, SharedProps } from '@/types/auth';

const memberNavItems: DashboardNavItem[] = [
    {
        id: 'overview',
        label: 'Overview',
        description: 'Track your active membership window, upcoming coaching sessions, and recent activity.',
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
                <rect width="7" height="9" x="3" y="3" rx="1" />
                <rect width="7" height="5" x="14" y="3" rx="1" />
                <rect width="7" height="9" x="14" y="12" rx="1" />
                <rect width="7" height="5" x="3" y="16" rx="1" />
            </svg>
        ),
    },
    {
        id: 'store',
        label: 'Store / Cart',
        description: 'Browse gym merch and supplements, manage your cart, and place pickup orders.',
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
                <circle cx="8" cy="21" r="1" />
                <circle cx="19" cy="21" r="1" />
                <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
        ),
    },
    {
        id: 'packages',
        label: 'Packages',
        description: 'Compare membership tiers and coaching packages and submit subscription requests.',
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
    {
        id: 'attendance',
        label: 'QR Attendance',
        description: 'Present your personal QR pass at the front desk and review your check-in streak.',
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
                <rect width="5" height="5" x="3" y="3" rx="1" />
                <rect width="5" height="5" x="16" y="3" rx="1" />
                <rect width="5" height="5" x="3" y="16" rx="1" />
                <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
                <path d="M21 21v.01" />
                <path d="M12 7v3a2 2 0 0 1-2 2H7" />
                <path d="M3 12h.01" />
                <path d="M12 3h.01" />
                <path d="M12 16v.01" />
                <path d="M16 12h1" />
                <path d="M21 12v.01" />
                <path d="M12 21v-1" />
            </svg>
        ),
    },
];

export default function MemberDashboard() {
    const { auth } = usePage<SharedProps>().props;
    const [activeSection, setActiveSection] = useState('overview');
    const current = memberNavItems.find((item) => item.id === activeSection) ?? memberNavItems[0];

    return (
        <DashboardLayout
            title="Member Dashboard"
            portalLabel="Member Portal"
            homeHref="/dashboard"
            navItems={memberNavItems}
            activeSection={activeSection}
            onSelectSection={setActiveSection}
        >
            <section className="rounded-2xl border border-gym-border bg-gym-surface p-6 shadow-lg shadow-black/25">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-widest text-gym-primary uppercase">Welcome back</p>
                        <h2 className="mt-1 font-display text-3xl font-bold tracking-wide text-gym-ink uppercase">
                            {auth.user?.name ?? 'Gym Member'}
                        </h2>
                        <p className="mt-1 text-sm text-gym-subtle">{current.description}</p>
                    </div>
                    <span className="inline-flex w-fit items-center gap-2 rounded-full border border-gym-accent/40 bg-gym-accent/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-gym-accent uppercase">
                        <span className="size-2 rounded-full bg-gym-accent" aria-hidden="true" />
                        Member Access Active
                    </span>
                </div>
            </section>

            <section aria-label="Member portal modules" className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {memberNavItems.map((item) => {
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
                                    {isSelected ? 'Selected' : 'Module Shell'}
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

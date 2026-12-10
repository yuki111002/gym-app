import { Link } from '@inertiajs/react';
import type { CSSProperties } from 'react';

import { handleSpotlightLeave, handleSpotlightMove } from '@/components/spotlight';
import DashboardLayout from '@/layouts/DashboardLayout';
import type { DashboardNavItem } from '@/types/auth';

export const memberNavItems: DashboardNavItem[] = [
    {
        id: 'overview',
        label: 'Overview',
        href: '/dashboard',
        description: 'View your active plan and gym shortcuts.',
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
        id: 'cart',
        label: 'Cart',
        href: '/cart',
        description: 'Review your pickup cart and track front-desk order history.',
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
        id: 'store',
        label: 'Products',
        href: '/store',
        description: 'Shop gym apparel and supplements for front-desk pickup.',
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
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
        ),
    },
    {
        id: 'packages',
        label: 'Packages',
        href: '/packages',
        description: 'Compare memberships and 1-on-1 coaching plans.',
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
        href: '/attendance/scan',
        description: 'Scan the daily front-desk QR code to check in.',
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

interface CardAccentTheme {
    accentRgb: string;
    iconClass: string;
    arrowClass: string;
}

const CARD_ACCENTS: Record<string, CardAccentTheme> = {
    attendance: {
        accentRgb: '249 115 22',
        iconClass:
            'border-obsidian-orange/30 bg-obsidian-orange/12 text-obsidian-orange-light group-hover:border-obsidian-orange/60 group-hover:bg-obsidian-orange/20',
        arrowClass:
            'group-hover:border-obsidian-orange/50 group-hover:bg-obsidian-orange/12 group-hover:text-obsidian-orange-light',
    },
    packages: {
        accentRgb: '16 185 129',
        iconClass:
            'border-emerald-400/30 bg-emerald-400/12 text-emerald-300 group-hover:border-emerald-400/60 group-hover:bg-emerald-400/20',
        arrowClass: 'group-hover:border-emerald-400/50 group-hover:bg-emerald-400/12 group-hover:text-emerald-300',
    },
    store: {
        accentRgb: '245 158 11',
        iconClass:
            'border-amber-400/30 bg-amber-400/12 text-amber-300 group-hover:border-amber-400/60 group-hover:bg-amber-400/20',
        arrowClass: 'group-hover:border-amber-400/50 group-hover:bg-amber-400/12 group-hover:text-amber-300',
    },
    cart: {
        accentRgb: '56 189 248',
        iconClass:
            'border-sky-400/30 bg-sky-400/12 text-sky-300 group-hover:border-sky-400/60 group-hover:bg-sky-400/20',
        arrowClass: 'group-hover:border-sky-400/50 group-hover:bg-sky-400/12 group-hover:text-sky-300',
    },
};

export default function MemberDashboard() {
    return (
        <DashboardLayout title="Overview" homeHref="/dashboard" navItems={memberNavItems} activeSection="overview">
            <section aria-label="Quick actions" className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {memberNavItems
                    .filter((item) => item.id !== 'overview')
                    .map((item) => {
                        const accent = CARD_ACCENTS[item.id] ?? CARD_ACCENTS.attendance;
                        const cardStyle = { '--card-accent': accent.accentRgb } as CSSProperties;

                        const cardContent = (
                            <>
                                <div className="flex min-w-0 items-start gap-4">
                                    <span
                                        className={`flex size-12 shrink-0 items-center justify-center rounded-xl border transition-colors duration-200 motion-reduce:transition-none ${accent.iconClass}`}
                                    >
                                        {item.icon}
                                    </span>
                                    <div className="min-w-0">
                                        <h2 className="font-display text-2xl font-bold tracking-wide text-white uppercase">
                                            {item.label}
                                        </h2>
                                        <p className="mt-1 text-sm leading-snug text-obsidian-muted">
                                            {item.description}
                                        </p>
                                    </div>
                                </div>

                                <span
                                    aria-hidden="true"
                                    className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-400 transition-[color,border-color,background-color,transform] duration-200 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 ${accent.arrowClass}`}
                                >
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="size-4"
                                    >
                                        <path d="M5 12h14" />
                                        <path d="m12 5 7 7-7 7" />
                                    </svg>
                                </span>
                            </>
                        );

                        if (item.href) {
                            return (
                                <Link
                                    key={item.id}
                                    href={item.href}
                                    prefetch
                                    cacheFor="30s"
                                    style={cardStyle}
                                    onPointerMove={handleSpotlightMove}
                                    onPointerLeave={handleSpotlightLeave}
                                    onPointerCancel={handleSpotlightLeave}
                                    className="obsidian-action-card group flex cursor-pointer items-center justify-between gap-5 rounded-2xl border border-white/12 bg-gradient-to-b from-zinc-900/95 to-zinc-950/90 p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange sm:p-6"
                                >
                                    {cardContent}
                                </Link>
                            );
                        }

                        return (
                            <div
                                key={item.id}
                                className="obsidian-portal-card flex items-center justify-between gap-5 rounded-2xl border border-white/10 bg-zinc-900/70 p-5 opacity-80 sm:p-6"
                            >
                                {cardContent}
                            </div>
                        );
                    })}
            </section>
        </DashboardLayout>
    );
}

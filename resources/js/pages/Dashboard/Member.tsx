import { Link } from '@inertiajs/react';
import type { CSSProperties } from 'react';

import MagneticButton from '@/components/MagneticButton';
import { handleSpotlightLeave, handleSpotlightMove } from '@/components/spotlight';
import DashboardLayout from '@/layouts/DashboardLayout';
import { type DashboardNavItem, type MemberSubscriptionSummary, formatDate, formatPrice } from '@/types/auth';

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
        id: 'store',
        label: 'Store / Cart',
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
                <circle cx="8" cy="21" r="1" />
                <circle cx="19" cy="21" r="1" />
                <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
        ),
    },
    {
        id: 'orders',
        label: 'My Orders',
        href: '/orders',
        description: 'Check payment and pickup status on your orders.',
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

interface MemberDashboardProps {
    subscription: MemberSubscriptionSummary | null;
}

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
    orders: {
        accentRgb: '56 189 248',
        iconClass:
            'border-sky-400/30 bg-sky-400/12 text-sky-300 group-hover:border-sky-400/60 group-hover:bg-sky-400/20',
        arrowClass: 'group-hover:border-sky-400/50 group-hover:bg-sky-400/12 group-hover:text-sky-300',
    },
};

function getStatusBadge(status: string): { pillClass: string; dotClass: string; label: string } {
    if (status === 'active') {
        return {
            pillClass: 'border-emerald-400/35 bg-emerald-400/12 text-emerald-300',
            dotClass: 'bg-emerald-400',
            label: 'Active',
        };
    }
    if (status === 'pending') {
        return {
            pillClass: 'border-amber-400/35 bg-amber-400/12 text-amber-300',
            dotClass: 'status-dot-pulse bg-amber-400',
            label: 'Pending',
        };
    }
    if (status === 'expired') {
        return {
            pillClass: 'border-rose-400/35 bg-rose-400/12 text-rose-300',
            dotClass: 'bg-rose-400',
            label: 'Expired',
        };
    }
    return {
        pillClass: 'border-white/15 bg-white/[0.05] text-zinc-300',
        dotClass: 'bg-zinc-400',
        label: 'No Plan',
    };
}

export default function MemberDashboard({ subscription }: MemberDashboardProps) {
    const statusBadge = getStatusBadge(subscription?.status ?? 'none');

    return (
        <DashboardLayout title="Overview" homeHref="/dashboard" navItems={memberNavItems} activeSection="overview">
            <section
                aria-label="Current subscription"
                className="obsidian-subscription-card rounded-2xl border border-obsidian-orange/30 bg-zinc-900/95 p-6 sm:p-8"
            >
                <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-3">
                            <p className="text-xs font-semibold tracking-[0.2em] text-obsidian-orange-light uppercase">
                                Current Subscription
                            </p>
                            <span
                                className={`inline-flex items-center gap-2 rounded-full border px-3 py-0.5 text-xs font-semibold tracking-wide uppercase ${statusBadge.pillClass}`}
                            >
                                <span
                                    aria-hidden="true"
                                    className={`size-2 shrink-0 rounded-full ${statusBadge.dotClass}`}
                                />
                                <span>{statusBadge.label}</span>
                            </span>
                        </div>

                        <h2 className="mt-2.5 font-display text-3xl font-bold tracking-wide text-white uppercase sm:text-4xl">
                            {subscription ? subscription.package_name : 'No Active Plan'}
                        </h2>

                        {subscription ? (
                            <p className="mt-2 flex items-baseline gap-2">
                                <span className="font-display text-4xl font-bold tabular-nums text-obsidian-orange-light sm:text-5xl">
                                    {formatPrice(subscription.price_cents)}
                                </span>
                                <span className="text-sm font-medium text-obsidian-muted">
                                    / {subscription.duration_days} days
                                </span>
                            </p>
                        ) : (
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-obsidian-subtle">
                                Pick a membership or 1-on-1 coaching plan to unlock floor access and daily QR check-in.
                            </p>
                        )}
                    </div>

                    <MagneticButton maxOffset={4} className="shrink-0">
                        <Link
                            href="/packages"
                            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-obsidian-orange px-5 py-2.5 text-sm font-bold tracking-wide text-obsidian shadow-lg shadow-obsidian-orange/25 transition-[background-color,box-shadow] duration-200 hover:bg-obsidian-orange-light hover:shadow-[0_0_24px_rgba(249,115,22,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto motion-reduce:transition-none"
                        >
                            Browse Packages
                        </Link>
                    </MagneticButton>
                </div>

                {subscription && (
                    <dl className="mt-6 grid grid-cols-1 gap-3.5 border-t border-white/10 pt-6 sm:grid-cols-3">
                        <div className="rounded-xl border border-white/10 bg-zinc-950/75 px-4 py-3.5">
                            <dt className="text-xs font-semibold tracking-wider text-obsidian-muted uppercase">
                                Plan Type
                            </dt>
                            <dd className="mt-1 font-display text-2xl font-bold tracking-wide text-white uppercase">
                                {subscription.package_type}
                            </dd>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-zinc-950/75 px-4 py-3.5">
                            <dt className="text-xs font-semibold tracking-wider text-obsidian-muted uppercase">
                                Started
                            </dt>
                            <dd className="mt-1 text-base font-semibold text-obsidian-ink">
                                {subscription.starts_at ? formatDate(subscription.starts_at) : 'Awaiting approval'}
                            </dd>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-zinc-950/75 px-4 py-3.5">
                            <dt className="text-xs font-semibold tracking-wider text-obsidian-muted uppercase">
                                Expires
                            </dt>
                            <dd className="mt-1 text-base font-semibold text-obsidian-ink">
                                {subscription.ends_at ? formatDate(subscription.ends_at) : 'Pending activation'}
                            </dd>
                        </div>
                    </dl>
                )}
            </section>

            <section aria-label="Quick actions" className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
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
                                        <h3 className="font-display text-2xl font-bold tracking-wide text-white uppercase">
                                            {item.label}
                                        </h3>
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

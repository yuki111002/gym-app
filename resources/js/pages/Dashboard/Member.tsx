import { Link, usePage } from '@inertiajs/react';

import DashboardLayout from '@/layouts/DashboardLayout';
import {
    type DashboardNavItem,
    type MemberSubscriptionSummary,
    type SharedProps,
    formatDate,
    formatPrice,
} from '@/types/auth';

export const memberNavItems: DashboardNavItem[] = [
    {
        id: 'overview',
        label: 'Overview',
        href: '/dashboard',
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
        href: '/store',
        description: 'Browse gym merch and supplements, manage your cart, and place pickup orders.',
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
        description: 'Track your merch and supplement pickup orders from pending to front-desk pickup.',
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
        description: 'Compare membership tiers and coaching packages and submit subscription requests.',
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
        description: 'Scan the daily front-desk QR code to check in and review your attendance history.',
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

function statusBadgeStyle(status: string): string {
    if (status === 'active') {
        return 'border-gym-accent/40 bg-gym-accent/15 text-gym-accent';
    }
    if (status === 'pending') {
        return 'border-gym-primary/40 bg-gym-primary/15 text-gym-primary-hover';
    }
    if (status === 'expired') {
        return 'border-gym-danger/40 bg-gym-danger/15 text-gym-danger';
    }
    return 'border-gym-border bg-gym-muted text-gym-subtle';
}

export default function MemberDashboard({ subscription }: MemberDashboardProps) {
    const { auth } = usePage<SharedProps>().props;

    return (
        <DashboardLayout
            title="Member Dashboard"
            portalLabel="Member Portal"
            homeHref="/dashboard"
            navItems={memberNavItems}
            activeSection="overview"
        >
            <section className="rounded-2xl border border-gym-border bg-gym-surface p-6 shadow-lg shadow-black/25">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-widest text-gym-primary uppercase">Welcome back</p>
                        <h2 className="mt-1 font-display text-3xl font-bold tracking-wide text-gym-ink uppercase">
                            {auth.user?.name ?? 'Gym Member'}
                        </h2>
                        <p className="mt-1 text-sm text-gym-subtle">
                            Review your current plan status or explore membership and 1-on-1 coaching packages.
                        </p>
                    </div>
                    <Link
                        href="/packages"
                        className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-gym-primary px-5 py-2.5 text-sm font-bold tracking-wide text-gym-on-primary shadow-md shadow-gym-primary/20 transition-colors duration-150 hover:bg-gym-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary motion-reduce:transition-none"
                    >
                        Browse Packages
                    </Link>
                </div>
            </section>

            <section
                aria-label="Current subscription"
                className="mt-6 rounded-2xl border border-gym-border bg-gym-surface p-6 shadow-lg shadow-black/25"
            >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-widest text-gym-subtle uppercase">
                            Current Subscription
                        </p>
                        <h3 className="mt-1 font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                            {subscription ? subscription.package_name : 'No Subscription Yet'}
                        </h3>
                    </div>

                    <span
                        className={`inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold tracking-wide uppercase ${statusBadgeStyle(
                            subscription?.status ?? 'none',
                        )}`}
                    >
                        {subscription ? subscription.status : 'none'}
                    </span>
                </div>

                {subscription ? (
                    <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-gym-border bg-gym-card/70 p-4">
                            <dt className="text-xs font-semibold tracking-wider text-gym-subtle uppercase">
                                Plan Type
                            </dt>
                            <dd className="mt-1.5 font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                                {subscription.package_type}
                            </dd>
                        </div>
                        <div className="rounded-xl border border-gym-border bg-gym-card/70 p-4">
                            <dt className="text-xs font-semibold tracking-wider text-gym-subtle uppercase">
                                Price & Duration
                            </dt>
                            <dd className="mt-1.5 font-display text-2xl font-bold tabular-nums text-gym-ink">
                                {formatPrice(subscription.price_cents)}
                                <span className="ml-1.5 font-sans text-xs font-medium text-gym-subtle">
                                    / {subscription.duration_days} days
                                </span>
                            </dd>
                        </div>
                        <div className="rounded-xl border border-gym-border bg-gym-card/70 p-4">
                            <dt className="text-xs font-semibold tracking-wider text-gym-subtle uppercase">Started</dt>
                            <dd className="mt-1.5 text-base font-semibold text-gym-ink">
                                {subscription.starts_at ? formatDate(subscription.starts_at) : 'Awaiting approval'}
                            </dd>
                        </div>
                        <div className="rounded-xl border border-gym-border bg-gym-card/70 p-4">
                            <dt className="text-xs font-semibold tracking-wider text-gym-subtle uppercase">Expires</dt>
                            <dd className="mt-1.5 text-base font-semibold text-gym-ink">
                                {subscription.ends_at ? formatDate(subscription.ends_at) : 'Pending activation'}
                            </dd>
                        </div>
                    </dl>
                ) : (
                    <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-xl border border-dashed border-gym-border bg-gym-canvas/40 p-5 sm:flex-row sm:items-center">
                        <p className="text-sm text-gym-subtle">
                            You have not availed a membership or coaching package yet. Choose a plan to get started.
                        </p>
                        <Link
                            href="/packages"
                            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-gym-primary/60 bg-gym-primary/15 px-4 py-2 text-sm font-semibold text-gym-primary-hover transition-colors duration-150 hover:bg-gym-primary hover:text-gym-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary motion-reduce:transition-none"
                        >
                            View Available Plans
                        </Link>
                    </div>
                )}
            </section>

            <section aria-label="Member portal modules" className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {memberNavItems
                    .filter((item) => item.id !== 'overview')
                    .map((item) => {
                        const cardContent = (
                            <>
                                <div className="flex w-full items-center justify-between gap-3">
                                    <span className="flex size-10 items-center justify-center rounded-lg bg-gym-muted text-gym-primary">
                                        {item.icon}
                                    </span>
                                    <span className="rounded-full bg-gym-canvas/70 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-gym-subtle uppercase">
                                        {item.href ? 'Available' : 'Coming Soon'}
                                    </span>
                                </div>
                                <h3 className="mt-4 font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                                    {item.label}
                                </h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-gym-subtle">{item.description}</p>
                            </>
                        );

                        if (item.href) {
                            return (
                                <Link
                                    key={item.id}
                                    href={item.href}
                                    className="flex cursor-pointer flex-col items-start rounded-xl border border-gym-border bg-gym-surface p-5 text-left transition-colors duration-150 hover:border-gym-primary/60 hover:bg-gym-card/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary motion-reduce:transition-none"
                                >
                                    {cardContent}
                                </Link>
                            );
                        }

                        return (
                            <div
                                key={item.id}
                                className="flex flex-col items-start rounded-xl border border-gym-border bg-gym-surface/70 p-5 opacity-85"
                            >
                                {cardContent}
                            </div>
                        );
                    })}
            </section>
        </DashboardLayout>
    );
}

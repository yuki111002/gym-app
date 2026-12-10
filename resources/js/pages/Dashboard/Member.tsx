import { Form, Link } from '@inertiajs/react';
import { useState } from 'react';

import DashboardLayout from '@/layouts/DashboardLayout';
import { formatPhp } from '@/lib/currency';
import {
    type DashboardNavItem,
    type MemberAttendanceSummary,
    type MemberRecentOrderItem,
    type MemberSubscriptionSummary,
    type ProductItem,
    formatDate,
} from '@/types/auth';

export const memberNavItems: DashboardNavItem[] = [
    {
        id: 'overview',
        label: 'Overview',
        href: '/dashboard',
        description: 'Membership status, check-ins, and recent pickups',
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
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
        description: 'Pickup cart and front-desk order history',
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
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
        description: 'Apparel and supplements for front-desk pickup',
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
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
        description: 'Memberships and 1-on-1 coaching plans',
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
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
        description: 'Daily front-desk QR check-in scanner',
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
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
    attendance_summary: MemberAttendanceSummary;
    recent_orders: MemberRecentOrderItem[];
    featured_products: ProductItem[];
}

function getStatusMeta(status: string | undefined): { label: string; dotClass: string; textClass: string } {
    if (status === 'active') {
        return { label: 'Active pass', dotClass: 'bg-[#4cc38a]', textClass: 'text-[#4cc38a]' };
    }
    if (status === 'pending') {
        return { label: 'Pending front-desk approval', dotClass: 'bg-[#e5a93c]', textClass: 'text-[#e5a93c]' };
    }
    if (status === 'expired') {
        return { label: 'Expired', dotClass: 'bg-[#e5484d]', textClass: 'text-[#e5484d]' };
    }
    return { label: 'No plan selected', dotClass: 'bg-[#85858b]', textClass: 'text-[#85858b]' };
}

function getOrderStatusMeta(status: MemberRecentOrderItem['status']): { label: string; dotClass: string } {
    if (status === 'picked_up') return { label: 'Picked up', dotClass: 'bg-[#4cc38a]' };
    if (status === 'paid') return { label: 'Paid', dotClass: 'bg-[#60a5fa]' };
    if (status === 'cancelled') return { label: 'Cancelled', dotClass: 'bg-[#e5484d]' };
    return { label: 'Pending pickup', dotClass: 'bg-[#e5a93c]' };
}

function buildLast30UtcDates(): string[] {
    const today = new Date();
    const dates: string[] = [];
    for (let offset = 29; offset >= 0; offset--) {
        const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - offset));
        dates.push(d.toISOString().slice(0, 10));
    }
    return dates;
}

export default function MemberDashboard({
    subscription,
    attendance_summary,
    recent_orders,
    featured_products,
}: MemberDashboardProps) {
    const [confirmingCancel, setConfirmingCancel] = useState(false);

    const statusMeta = getStatusMeta(subscription?.status);
    const attendedSet = new Set(attendance_summary.recent_dates);
    const rollingDays = buildLast30UtcDates();

    return (
        <DashboardLayout title="Overview" homeHref="/dashboard" navItems={memberNavItems} activeSection="overview">
            <div className="space-y-6">
                {/* Top Row: Floor Pass (7 cols) + Attendance Ledger (5 cols) */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <section
                        aria-label="Membership status"
                        className="relative flex flex-col justify-between rounded-xl border border-[#ededed]/[0.08] bg-[#19191b] p-6 lg:col-span-7"
                    >
                        <span aria-hidden="true" className="absolute inset-y-6 left-0 w-0.5 rounded-r bg-[#f97316]" />

                        <div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-normal text-[#85858b]">Membership pass</span>
                                <span
                                    className={`inline-flex items-center gap-2 text-xs font-medium ${statusMeta.textClass}`}
                                >
                                    <span
                                        aria-hidden="true"
                                        className={`size-1.5 rounded-full ${statusMeta.dotClass}`}
                                    />
                                    <span>{statusMeta.label}</span>
                                </span>
                            </div>

                            {subscription ? (
                                <>
                                    <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
                                        <div>
                                            <h2 className="text-2xl font-medium tracking-[-0.02em] text-[#ededed]">
                                                {subscription.package.name}
                                            </h2>
                                            {subscription.package.description && (
                                                <p className="mt-1 max-w-xl text-sm text-[#a1a1a6]">
                                                    {subscription.package.description}
                                                </p>
                                            )}
                                        </div>
                                        <div className="text-left sm:text-right">
                                            <p className="font-mono text-2xl font-medium tracking-[-0.02em] tabular-nums text-[#ededed]">
                                                {formatPhp(subscription.package.price_cents)}
                                            </p>
                                            <p className="mt-0.5 font-mono text-xs tabular-nums text-[#85858b]">
                                                {subscription.package.duration_days} days ·{' '}
                                                {subscription.package.type === 'coaching' ? 'Coaching' : 'Membership'}
                                            </p>
                                        </div>
                                    </div>

                                    <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-[#ededed]/[0.08] pt-5 sm:grid-cols-3">
                                        <div>
                                            <dt className="text-xs text-[#85858b]">Requested</dt>
                                            <dd className="mt-1 font-mono text-sm tabular-nums text-[#ededed]">
                                                {formatDate(subscription.requested_at)}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs text-[#85858b]">Started</dt>
                                            <dd className="mt-1 font-mono text-sm tabular-nums text-[#ededed]">
                                                {subscription.starts_at
                                                    ? formatDate(subscription.starts_at)
                                                    : 'Awaiting desk'}
                                            </dd>
                                        </div>
                                        <div className="col-span-2 sm:col-span-1">
                                            <dt className="text-xs text-[#85858b]">Expires</dt>
                                            <dd className="mt-1 font-mono text-sm tabular-nums text-[#ededed]">
                                                {subscription.expires_at
                                                    ? formatDate(subscription.expires_at)
                                                    : 'After approval'}
                                            </dd>
                                        </div>
                                    </dl>
                                </>
                            ) : (
                                <div className="mt-4">
                                    <h2 className="text-2xl font-medium tracking-[-0.02em] text-[#ededed]">
                                        No active gym pass
                                    </h2>
                                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#a1a1a6]">
                                        Pick a 30-day floor pass, 3-month block, or 1-on-1 coaching package. Pay in
                                        person at reception to activate daily QR check-in.
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#ededed]/[0.08] pt-5">
                            <div className="flex flex-wrap items-center gap-2">
                                <Link
                                    href="/packages"
                                    prefetch
                                    cacheFor="30s"
                                    className="inline-flex h-9 items-center justify-center rounded-lg bg-[#f97316] px-4 text-sm font-medium text-[#0f0f10] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#fb923c] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
                                >
                                    {subscription ? 'Manage plan' : 'Choose a plan'}
                                </Link>

                                {subscription?.can_cancel && !confirmingCancel && (
                                    <button
                                        type="button"
                                        onClick={() => setConfirmingCancel(true)}
                                        className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-[#ededed]/[0.1] bg-[#232325] px-3 text-sm font-medium text-[#a1a1a6] transition-colors duration-150 hover:border-[#e5484d]/40 hover:text-[#e5484d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                                    >
                                        Cancel request
                                    </button>
                                )}

                                {subscription?.can_cancel && confirmingCancel && (
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Form
                                            action={`/subscriptions/${subscription.id}`}
                                            method="delete"
                                            onSuccess={() => setConfirmingCancel(false)}
                                        >
                                            {({ processing }) => (
                                                <button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-[#e5484d] px-3 text-sm font-medium text-white transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed] disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {processing ? 'Cancelling' : 'Confirm cancel'}
                                                </button>
                                            )}
                                        </Form>
                                        <button
                                            type="button"
                                            onClick={() => setConfirmingCancel(false)}
                                            className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-[#ededed]/[0.08] bg-[#232325] px-3 text-sm font-medium text-[#a1a1a6] transition-colors duration-150 hover:text-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                                        >
                                            Keep
                                        </button>
                                    </div>
                                )}
                            </div>

                            {subscription?.status === 'pending' && (
                                <span className="text-xs text-[#85858b]">Pay at reception to activate</span>
                            )}
                        </div>
                    </section>

                    <section
                        aria-label="Floor attendance"
                        className="flex flex-col justify-between rounded-xl border border-[#ededed]/[0.08] bg-[#19191b] p-6 lg:col-span-5"
                    >
                        <div>
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-normal text-[#85858b]">Floor attendance</span>
                                <span
                                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                                        attendance_summary.checked_in_today ? 'text-[#4cc38a]' : 'text-[#85858b]'
                                    }`}
                                >
                                    <span
                                        aria-hidden="true"
                                        className={`size-1.5 rounded-full ${
                                            attendance_summary.checked_in_today ? 'bg-[#4cc38a]' : 'bg-[#85858b]'
                                        }`}
                                    />
                                    <span>
                                        {attendance_summary.checked_in_today ? 'Checked in today' : 'Not scanned today'}
                                    </span>
                                </span>
                            </div>

                            <div className="mt-4 flex items-baseline justify-between gap-4">
                                <div>
                                    <p className="font-mono text-3xl font-medium tracking-[-0.02em] tabular-nums text-[#ededed]">
                                        {attendance_summary.month_count}
                                    </p>
                                    <p className="mt-1 text-xs text-[#a1a1a6]">Valid check-ins in the last 30 days</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-mono text-lg font-medium tabular-nums text-[#a1a1a6]">
                                        {attendance_summary.total_count}
                                    </p>
                                    <p className="text-xs text-[#85858b]">All time</p>
                                </div>
                            </div>

                            {/* 30-day cadence strip built from real AttendanceLog dates */}
                            <div className="mt-5">
                                <div
                                    role="img"
                                    aria-label={`${attendance_summary.month_count} check-ins across the last 30 days`}
                                    className="grid grid-cols-15 gap-1 sm:grid-cols-30"
                                >
                                    {rollingDays.map((dayIso) => {
                                        const attended = attendedSet.has(dayIso);
                                        return (
                                            <span
                                                key={dayIso}
                                                title={`${dayIso}: ${attended ? 'Checked in' : 'No visit'}`}
                                                className={`h-5 rounded-[3px] ${
                                                    attended ? 'bg-[#f97316]' : 'bg-[#232325]'
                                                }`}
                                            />
                                        );
                                    })}
                                </div>
                                <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-[#85858b]">
                                    <span>30d ago</span>
                                    <span>
                                        {attendance_summary.last_checked_in_at
                                            ? `Last visit ${formatDate(attendance_summary.last_checked_in_at)}`
                                            : 'Today'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#ededed]/[0.08] pt-5">
                            <span className="text-xs text-[#85858b]">Daily rotating UTC desk code</span>
                            <Link
                                href="/attendance/scan"
                                prefetch
                                cacheFor="30s"
                                className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-[#ededed]/[0.1] bg-[#232325] px-4 text-sm font-medium text-[#ededed] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#ededed]/[0.2] hover:bg-[#2c2c2f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                            >
                                Scan QR
                            </Link>
                        </div>
                    </section>
                </div>

                {/* Bottom Row: Recent Pickup Orders (6 cols) + Front-Desk Gear Pickup (6 cols) */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <section
                        aria-label="Recent pickup orders"
                        className="flex flex-col justify-between rounded-xl border border-[#ededed]/[0.08] bg-[#19191b] p-6 lg:col-span-6"
                    >
                        <div>
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-base font-medium text-[#ededed]">Recent pickup orders</h2>
                                    <p className="mt-0.5 text-xs text-[#85858b]">
                                        Front-desk gear and supplement reservations
                                    </p>
                                </div>
                                <Link
                                    href="/orders"
                                    prefetch
                                    cacheFor="30s"
                                    className="text-xs font-medium text-[#a1a1a6] transition-colors duration-150 hover:text-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                                >
                                    Order history
                                </Link>
                            </div>

                            {recent_orders.length === 0 ? (
                                <div className="mt-5 rounded-lg border border-dashed border-[#ededed]/[0.08] bg-[#141415] px-4 py-8 text-center">
                                    <p className="text-sm font-medium text-[#ededed]">No pickup orders yet</p>
                                    <p className="mt-1 text-xs text-[#85858b]">
                                        Reserve merch or supplements online and settle at the front desk
                                    </p>
                                </div>
                            ) : (
                                <ul className="mt-4 divide-y divide-[#ededed]/[0.08]">
                                    {recent_orders.map((order) => {
                                        const meta = getOrderStatusMeta(order.status);
                                        return (
                                            <li
                                                key={order.id}
                                                className="flex items-center justify-between gap-4 py-3 first:pt-1 last:pb-0"
                                            >
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-mono text-sm font-medium tabular-nums text-[#ededed]">
                                                            #{order.id}
                                                        </span>
                                                        <span className="text-xs text-[#85858b]">
                                                            {order.item_count}{' '}
                                                            {order.item_count === 1 ? 'item' : 'items'}
                                                        </span>
                                                    </div>
                                                    <p className="mt-0.5 font-mono text-xs tabular-nums text-[#85858b]">
                                                        {formatDate(order.created_at)}
                                                    </p>
                                                </div>

                                                <div className="flex shrink-0 items-center gap-4">
                                                    <span className="inline-flex items-center gap-1.5 text-xs text-[#a1a1a6]">
                                                        <span
                                                            aria-hidden="true"
                                                            className={`size-1.5 rounded-full ${meta.dotClass}`}
                                                        />
                                                        <span>{meta.label}</span>
                                                    </span>
                                                    <span className="min-w-20 text-right font-mono text-sm font-medium tabular-nums text-[#ededed]">
                                                        {formatPhp(order.total_cents)}
                                                    </span>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    </section>

                    <section
                        aria-label="Front-desk gear pickup"
                        className="flex flex-col justify-between rounded-xl border border-[#ededed]/[0.08] bg-[#19191b] p-6 lg:col-span-6"
                    >
                        <div>
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-base font-medium text-[#ededed]">Front-desk gear pickup</h2>
                                    <p className="mt-0.5 text-xs text-[#85858b]">In stock at reception today</p>
                                </div>
                                <Link
                                    href="/store"
                                    prefetch
                                    cacheFor="30s"
                                    className="text-xs font-medium text-[#a1a1a6] transition-colors duration-150 hover:text-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                                >
                                    All products
                                </Link>
                            </div>

                            {featured_products.length === 0 ? (
                                <div className="mt-5 rounded-lg border border-dashed border-[#ededed]/[0.08] bg-[#141415] px-4 py-8 text-center">
                                    <p className="text-sm text-[#a1a1a6]">No products currently stocked</p>
                                </div>
                            ) : (
                                <ul className="mt-4 divide-y divide-[#ededed]/[0.08]">
                                    {featured_products.map((product) => (
                                        <li
                                            key={product.id}
                                            className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                                        >
                                            <Link
                                                href="/store"
                                                prefetch
                                                cacheFor="30s"
                                                className="group flex min-w-0 flex-1 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                                            >
                                                <img
                                                    src={
                                                        product.image_url ?? '/images/products/oversized-pump-tee.webp'
                                                    }
                                                    alt={product.name}
                                                    width={80}
                                                    height={60}
                                                    loading="lazy"
                                                    decoding="async"
                                                    className="h-12 w-16 shrink-0 rounded-md border border-[#ededed]/[0.08] bg-[#141415] object-cover"
                                                />
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-medium text-[#ededed] transition-colors duration-150 group-hover:text-[#f97316]">
                                                        {product.name}
                                                    </p>
                                                    <p className="mt-0.5 truncate text-xs text-[#85858b]">
                                                        {product.variant ?? product.category} ·{' '}
                                                        <span className="font-mono tabular-nums">
                                                            {product.stock} left
                                                        </span>
                                                    </p>
                                                </div>
                                            </Link>

                                            <span className="shrink-0 font-mono text-sm font-medium tabular-nums text-[#ededed]">
                                                {formatPhp(product.price_cents)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </DashboardLayout>
    );
}

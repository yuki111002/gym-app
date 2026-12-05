import { Form, router } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';

import DashboardLayout from '@/layouts/DashboardLayout';
import {
    type ClientMonitorFilters,
    type ClientRow,
    type DashboardNavItem,
    type StatusCounts,
    formatDate,
} from '@/types/auth';

export const personnelNavItems: DashboardNavItem[] = [
    {
        id: 'subscriptions',
        label: 'Client Subscriptions',
        href: '/personnel/clients',
        description: 'Review pending membership requests, activate passes, and monitor upcoming expirations.',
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
        href: '/personnel/attendance',
        description: 'Display the daily front-desk check-in QR code and monitor member attendance logs.',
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
        href: '/personnel/orders',
        description: 'Track pending merchandise and supplement orders through payment and front-desk pickup.',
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
        href: '/personnel/inventory',
        description: 'Manage product stock counts, pricing, variants, and active storefront availability.',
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

interface PersonnelDashboardProps {
    clients: ClientRow[];
    counts: StatusCounts;
    filters: ClientMonitorFilters;
}

const statusTabs: { id: keyof StatusCounts; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'active', label: 'Active' },
    { id: 'pending', label: 'Pending' },
    { id: 'expired', label: 'Expired' },
];

function statusPillClasses(status: string): string {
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

function SubscriptionActions({ client }: { client: ClientRow }) {
    if (!client.subscription_id) {
        return <span className="text-xs text-gym-subtle">No request</span>;
    }

    const actionUrl = `/personnel/subscriptions/${client.subscription_id}`;

    return (
        <div className="flex flex-wrap items-center gap-2">
            {client.status !== 'active' && (
                <Form action={actionUrl} method="patch">
                    {({ processing }) => (
                        <>
                            <input type="hidden" name="status" value="active" />
                            <button
                                type="submit"
                                disabled={processing}
                                className="min-h-10 cursor-pointer rounded-lg bg-gym-accent px-3 py-1.5 text-xs font-bold tracking-wide text-gym-on-primary uppercase transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-accent disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {processing
                                    ? 'Saving...'
                                    : client.status === 'pending'
                                      ? 'Approve & Activate'
                                      : 'Reactivate'}
                            </button>
                        </>
                    )}
                </Form>
            )}
            {client.status !== 'expired' && (
                <Form action={actionUrl} method="patch">
                    {({ processing }) => (
                        <>
                            <input type="hidden" name="status" value="expired" />
                            <button
                                type="submit"
                                disabled={processing}
                                className="min-h-10 cursor-pointer rounded-lg border border-gym-border bg-gym-card px-3 py-1.5 text-xs font-semibold tracking-wide text-gym-subtle uppercase transition-colors duration-150 hover:border-gym-danger/60 hover:text-gym-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-danger disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {processing ? 'Saving...' : 'Mark Expired'}
                            </button>
                        </>
                    )}
                </Form>
            )}
        </div>
    );
}

export default function PersonnelDashboard({ clients, counts, filters }: PersonnelDashboardProps) {
    const [searchInput, setSearchInput] = useState(filters.search);

    function applyFilters(nextSearch: string, nextStatus: string) {
        const params: Record<string, string> = {};
        if (nextSearch.trim()) {
            params.search = nextSearch.trim();
        }
        if (nextStatus && nextStatus !== 'all') {
            params.status = nextStatus;
        }

        router.get('/personnel/clients', params, {
            preserveState: true,
            replace: true,
        });
    }

    function handleSearchSubmit(event: FormEvent) {
        event.preventDefault();
        applyFilters(searchInput, filters.status);
    }

    function handleReset() {
        setSearchInput('');
        applyFilters('', 'all');
    }

    return (
        <DashboardLayout
            title="Client Subscription Monitor"
            portalLabel="Personnel Console"
            homeHref="/personnel/dashboard"
            navItems={personnelNavItems}
            activeSection="subscriptions"
        >
            <section aria-label="Subscription summary" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-xl border border-gym-border bg-gym-surface p-4 shadow-sm">
                    <p className="text-xs font-semibold tracking-wider text-gym-subtle uppercase">Total Members</p>
                    <p className="mt-1 font-display text-3xl font-bold tabular-nums text-gym-ink">{counts.all}</p>
                </div>
                <div className="rounded-xl border border-gym-accent/30 bg-gym-surface p-4 shadow-sm">
                    <p className="text-xs font-semibold tracking-wider text-gym-accent uppercase">Active</p>
                    <p className="mt-1 font-display text-3xl font-bold tabular-nums text-gym-ink">{counts.active}</p>
                </div>
                <div className="rounded-xl border border-gym-primary/30 bg-gym-surface p-4 shadow-sm">
                    <p className="text-xs font-semibold tracking-wider text-gym-primary-hover uppercase">
                        Pending Approval
                    </p>
                    <p className="mt-1 font-display text-3xl font-bold tabular-nums text-gym-ink">{counts.pending}</p>
                </div>
                <div className="rounded-xl border border-gym-danger/30 bg-gym-surface p-4 shadow-sm">
                    <p className="text-xs font-semibold tracking-wider text-gym-danger uppercase">Expired</p>
                    <p className="mt-1 font-display text-3xl font-bold tabular-nums text-gym-ink">{counts.expired}</p>
                </div>
            </section>

            <section className="mt-6 rounded-2xl border border-gym-border bg-gym-surface p-5 shadow-lg shadow-black/25">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div role="tablist" aria-label="Filter by subscription status" className="flex flex-wrap gap-2">
                        {statusTabs.map((tab) => {
                            const active = filters.status === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => applyFilters(searchInput, tab.id)}
                                    className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary motion-reduce:transition-none ${
                                        active
                                            ? 'bg-gym-primary text-gym-on-primary shadow-sm'
                                            : 'border border-gym-border bg-gym-card text-gym-subtle hover:text-gym-ink'
                                    }`}
                                >
                                    <span>{tab.label}</span>
                                    <span
                                        className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                                            active ? 'bg-black/15 text-gym-on-primary' : 'bg-gym-canvas text-gym-subtle'
                                        }`}
                                    >
                                        {counts[tab.id]}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <form onSubmit={handleSearchSubmit} className="flex w-full gap-2 lg:w-auto">
                        <label htmlFor="client-search" className="sr-only">
                            Search clients by name or email
                        </label>
                        <input
                            id="client-search"
                            type="search"
                            value={searchInput}
                            onChange={(event) => setSearchInput(event.target.value)}
                            placeholder="Search name or email..."
                            className="min-h-11 w-full rounded-lg border border-gym-border bg-gym-canvas px-3.5 py-2 text-sm text-gym-ink placeholder:text-gym-subtle/50 focus:border-gym-primary focus:outline-none focus:ring-2 focus:ring-gym-primary/40 lg:w-64"
                        />
                        <button
                            type="submit"
                            className="min-h-11 shrink-0 cursor-pointer rounded-lg border border-gym-border bg-gym-card px-4 py-2 text-sm font-semibold text-gym-ink transition-colors duration-150 hover:border-gym-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary"
                        >
                            Search
                        </button>
                    </form>
                </div>

                {clients.length === 0 ? (
                    <div className="mt-6 rounded-xl border border-dashed border-gym-border bg-gym-canvas/40 p-10 text-center">
                        <p className="font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                            No Matching Clients
                        </p>
                        <p className="mt-1 text-sm text-gym-subtle">
                            Try clearing your search term or switching the subscription status filter.
                        </p>
                        {(filters.search || filters.status !== 'all') && (
                            <button
                                type="button"
                                onClick={handleReset}
                                className="mt-4 min-h-11 cursor-pointer rounded-lg bg-gym-primary px-4 py-2 text-sm font-bold text-gym-on-primary hover:bg-gym-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary"
                            >
                                Reset filters
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Mobile stacked cards */}
                        <div className="mt-5 flex flex-col gap-3 md:hidden">
                            {clients.map((client) => (
                                <div
                                    key={client.user_id}
                                    className="rounded-xl border border-gym-border bg-gym-card/60 p-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold text-gym-ink">{client.name}</p>
                                            <p className="truncate text-xs text-gym-subtle">{client.email}</p>
                                        </div>
                                        <span
                                            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${statusPillClasses(
                                                client.status,
                                            )}`}
                                        >
                                            {client.status}
                                        </span>
                                    </div>
                                    <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-gym-subtle">
                                        <span>
                                            Package:{' '}
                                            <strong className="text-gym-ink">{client.package_name ?? 'None'}</strong>
                                        </span>
                                        <span>
                                            Expires:{' '}
                                            <strong className="text-gym-ink">{formatDate(client.ends_at)}</strong>
                                        </span>
                                    </div>
                                    <div className="mt-3 border-t border-gym-border pt-3">
                                        <SubscriptionActions client={client} />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Desktop table */}
                        <div className="mt-5 hidden overflow-x-auto md:block">
                            <table className="w-full border-collapse text-left text-sm">
                                <thead>
                                    <tr className="border-b border-gym-border text-xs font-semibold tracking-wider text-gym-subtle uppercase">
                                        <th className="py-3 pr-4">Client</th>
                                        <th className="px-4 py-3">Package</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3">Expires</th>
                                        <th className="py-3 pl-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gym-border/70">
                                    {clients.map((client) => (
                                        <tr
                                            key={client.user_id}
                                            className="transition-colors duration-150 hover:bg-gym-card/40"
                                        >
                                            <td className="py-3.5 pr-4">
                                                <p className="font-semibold text-gym-ink">{client.name}</p>
                                                <p className="text-xs text-gym-subtle">{client.email}</p>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                {client.package_name ? (
                                                    <div>
                                                        <p className="font-medium text-gym-ink">
                                                            {client.package_name}
                                                        </p>
                                                        {client.duration_days && (
                                                            <p className="text-xs text-gym-subtle">
                                                                {client.package_type} · {client.duration_days} days
                                                            </p>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-gym-subtle">—</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <span
                                                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide uppercase ${statusPillClasses(
                                                        client.status,
                                                    )}`}
                                                >
                                                    {client.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 tabular-nums text-gym-subtle">
                                                {formatDate(client.ends_at)}
                                            </td>
                                            <td className="py-3.5 pl-4">
                                                <div className="flex justify-end">
                                                    <SubscriptionActions client={client} />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </section>
        </DashboardLayout>
    );
}

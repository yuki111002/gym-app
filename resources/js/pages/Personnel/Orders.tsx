import { Form, router } from '@inertiajs/react';

import DashboardLayout from '@/layouts/DashboardLayout';
import { formatPhp } from '@/lib/currency';
import { personnelNavItems } from '@/pages/Dashboard/Personnel';
import { type AppliedOrderFilters, type OrderStatusCounts, type PersonnelOrderRow, formatDateTime } from '@/types/auth';

interface PersonnelOrdersProps {
    orders: PersonnelOrderRow[];
    counts: OrderStatusCounts;
    filters: AppliedOrderFilters;
}

const statusTabs: { id: keyof OrderStatusCounts; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'Pending' },
    { id: 'paid', label: 'Paid' },
    { id: 'picked_up', label: 'Picked Up' },
    { id: 'cancelled', label: 'Cancelled' },
];

function statusBadgeClasses(status: PersonnelOrderRow['status']): string {
    if (status === 'picked_up') {
        return 'border-gym-accent/40 bg-gym-accent/15 text-gym-accent';
    }
    if (status === 'paid') {
        return 'border-sky-400/40 bg-sky-400/15 text-sky-300';
    }
    if (status === 'cancelled') {
        return 'border-gym-danger/40 bg-gym-danger/15 text-gym-danger';
    }
    return 'border-gym-primary/40 bg-gym-primary/15 text-gym-primary-hover';
}

function OrderActions({ order }: { order: PersonnelOrderRow }) {
    const actionUrl = `/personnel/orders/${order.id}`;

    return (
        <div className="flex flex-wrap items-center gap-2">
            {order.status === 'pending' && (
                <Form action={actionUrl} method="patch">
                    {({ processing }) => (
                        <>
                            <input type="hidden" name="status" value="paid" />
                            <button
                                type="submit"
                                disabled={processing}
                                className="min-h-10 cursor-pointer rounded-lg bg-gym-primary px-3 py-1.5 text-xs font-bold tracking-wide text-gym-on-primary uppercase hover:bg-gym-primary-hover disabled:opacity-60"
                            >
                                Mark Paid
                            </button>
                        </>
                    )}
                </Form>
            )}

            {(order.status === 'pending' || order.status === 'paid') && (
                <Form action={actionUrl} method="patch">
                    {({ processing }) => (
                        <>
                            <input type="hidden" name="status" value="picked_up" />
                            <button
                                type="submit"
                                disabled={processing}
                                className="min-h-10 cursor-pointer rounded-lg bg-gym-accent px-3 py-1.5 text-xs font-bold tracking-wide text-gym-on-primary uppercase hover:opacity-90 disabled:opacity-60"
                            >
                                Picked Up
                            </button>
                        </>
                    )}
                </Form>
            )}

            {order.status !== 'cancelled' && order.status !== 'picked_up' && (
                <Form action={actionUrl} method="patch">
                    {({ processing }) => (
                        <>
                            <input type="hidden" name="status" value="cancelled" />
                            <button
                                type="submit"
                                disabled={processing}
                                className="min-h-10 cursor-pointer rounded-lg border border-gym-border bg-gym-card px-3 py-1.5 text-xs font-semibold tracking-wide text-gym-subtle uppercase hover:border-gym-danger/60 hover:text-gym-danger disabled:opacity-60"
                            >
                                Cancel
                            </button>
                        </>
                    )}
                </Form>
            )}
        </div>
    );
}

export default function PersonnelOrders({ orders, counts, filters }: PersonnelOrdersProps) {
    function selectStatus(status: keyof OrderStatusCounts) {
        const params: Record<string, string> = {};
        if (status !== 'all') {
            params.status = status;
        }
        router.get('/personnel/orders', params, { preserveState: true, replace: true });
    }

    return (
        <DashboardLayout
            title="Order Fulfillment"
            portalLabel="Personnel Console"
            homeHref="/personnel/dashboard"
            navItems={personnelNavItems}
            activeSection="orders"
        >
            <section className="rounded-2xl border border-gym-border bg-gym-surface p-5 shadow-lg shadow-black/25">
                <div role="tablist" aria-label="Filter orders by status" className="flex flex-wrap gap-2">
                    {statusTabs.map((tab) => {
                        const active = filters.status === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => selectStatus(tab.id)}
                                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary ${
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

                {orders.length === 0 ? (
                    <div className="mt-6 rounded-xl border border-dashed border-gym-border bg-gym-canvas/40 p-10 text-center">
                        <p className="font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                            No Orders Found
                        </p>
                        <p className="mt-1 text-sm text-gym-subtle">
                            Member product pickup orders will appear here for front-desk fulfillment.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="mt-5 flex flex-col gap-3 md:hidden">
                            {orders.map((order) => (
                                <div key={order.id} className="rounded-xl border border-gym-border bg-gym-card/60 p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <p className="font-semibold text-gym-ink">
                                                #{order.id} · {order.member_name}
                                            </p>
                                            <p className="text-xs text-gym-subtle">{order.member_email}</p>
                                        </div>
                                        <span
                                            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${statusBadgeClasses(
                                                order.status,
                                            )}`}
                                        >
                                            {order.status.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <ul className="mt-3 flex flex-col gap-1 text-xs text-gym-subtle">
                                        {order.items.map((item) => (
                                            <li key={item.id}>
                                                <strong className="text-gym-ink">{item.quantity}×</strong>{' '}
                                                {item.product_name}
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="mt-3 flex items-center justify-between border-t border-gym-border pt-3">
                                        <span className="font-display text-xl font-bold tabular-nums text-gym-primary">
                                            {formatPhp(order.total_cents)}
                                        </span>
                                        <OrderActions order={order} />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-5 hidden overflow-x-auto md:block">
                            <table className="w-full border-collapse text-left text-sm">
                                <thead>
                                    <tr className="border-b border-gym-border text-xs font-semibold tracking-wider text-gym-subtle uppercase">
                                        <th className="py-3 pr-4">Order / Member</th>
                                        <th className="px-4 py-3">Items</th>
                                        <th className="px-4 py-3">Total</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="py-3 pl-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gym-border/70">
                                    {orders.map((order) => (
                                        <tr
                                            key={order.id}
                                            className="transition-colors duration-150 hover:bg-gym-card/40"
                                        >
                                            <td className="py-3.5 pr-4 align-top">
                                                <p className="font-semibold text-gym-ink">
                                                    #{order.id} · {order.member_name}
                                                </p>
                                                <p className="text-xs text-gym-subtle">{order.member_email}</p>
                                                <p className="mt-0.5 text-xs tabular-nums text-gym-subtle">
                                                    {formatDateTime(order.created_at)}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3.5 align-top">
                                                <ul className="flex flex-col gap-1 text-xs text-gym-subtle">
                                                    {order.items.map((item) => (
                                                        <li key={item.id}>
                                                            <strong className="text-gym-ink">{item.quantity}×</strong>{' '}
                                                            {item.product_name}
                                                            {item.variant && ` (${item.variant})`}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </td>
                                            <td className="px-4 py-3.5 align-top font-display text-xl font-bold tabular-nums text-gym-primary">
                                                {formatPhp(order.total_cents)}
                                            </td>
                                            <td className="px-4 py-3.5 align-top">
                                                <span
                                                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide uppercase ${statusBadgeClasses(
                                                        order.status,
                                                    )}`}
                                                >
                                                    {order.status.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className="py-3.5 pl-4 align-top">
                                                <div className="flex justify-end">
                                                    <OrderActions order={order} />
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

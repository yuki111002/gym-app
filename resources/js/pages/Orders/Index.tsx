import { Link } from '@inertiajs/react';

import DashboardLayout from '@/layouts/DashboardLayout';
import { memberNavItems } from '@/pages/Dashboard/Member';
import { type MemberOrderSummary, formatDateTime, formatPrice } from '@/types/auth';

interface OrdersIndexProps {
    orders: MemberOrderSummary[];
}

function orderStatusClasses(status: MemberOrderSummary['status']): string {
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

export default function OrdersIndex({ orders }: OrdersIndexProps) {
    return (
        <DashboardLayout
            title="My Orders"
            portalLabel="Member Portal"
            homeHref="/dashboard"
            navItems={memberNavItems}
            activeSection="orders"
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold tracking-widest text-gym-primary uppercase">Order History</p>
                    <h2 className="mt-1 font-display text-3xl font-bold tracking-wide text-gym-ink uppercase">
                        Front-Desk Pickup Orders
                    </h2>
                </div>
                <Link
                    href="/store"
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-gym-primary px-4 py-2 text-sm font-bold text-gym-on-primary hover:bg-gym-primary-hover"
                >
                    Shop Storefront
                </Link>
            </div>

            {orders.length === 0 ? (
                <section className="mt-6 rounded-2xl border border-dashed border-gym-border bg-gym-surface p-10 text-center">
                    <p className="font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                        No Orders Yet
                    </p>
                    <p className="mt-1 text-sm text-gym-subtle">
                        Place an order from the storefront to track its payment and pickup status here.
                    </p>
                </section>
            ) : (
                <section className="mt-6 flex flex-col gap-4">
                    {orders.map((order) => (
                        <article
                            key={order.id}
                            className="rounded-2xl border border-gym-border bg-gym-surface p-6 shadow-lg shadow-black/25"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gym-border pb-4">
                                <div>
                                    <h3 className="font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                                        Order #{order.id}
                                    </h3>
                                    <p className="text-xs tabular-nums text-gym-subtle">
                                        {formatDateTime(order.created_at)}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span
                                        className={`rounded-full border px-3 py-1 text-xs font-semibold tracking-wide uppercase ${orderStatusClasses(
                                            order.status,
                                        )}`}
                                    >
                                        {order.status.replace('_', ' ')}
                                    </span>
                                    <span className="font-display text-2xl font-bold tabular-nums text-gym-primary">
                                        {formatPrice(order.total_cents)}
                                    </span>
                                </div>
                            </div>

                            <ul className="mt-4 flex flex-col gap-2">
                                {order.items.map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex flex-wrap items-center justify-between gap-2 text-sm"
                                    >
                                        <span className="text-gym-ink">
                                            <strong className="tabular-nums text-gym-primary">{item.quantity}×</strong>{' '}
                                            {item.product_name}
                                            {item.variant && (
                                                <span className="ml-1.5 text-xs text-gym-subtle">({item.variant})</span>
                                            )}
                                        </span>
                                        <span className="tabular-nums text-gym-subtle">
                                            {formatPrice(item.line_total_cents)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </article>
                    ))}
                </section>
            )}
        </DashboardLayout>
    );
}

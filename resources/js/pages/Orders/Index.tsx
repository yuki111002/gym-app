import { Link } from '@inertiajs/react';

import CartOrderTabs from '@/components/CartOrderTabs';
import MagneticButton from '@/components/MagneticButton';
import DashboardLayout from '@/layouts/DashboardLayout';
import { memberNavItems } from '@/pages/Dashboard/Member';
import { type MemberOrderSummary, formatDateTime, formatPrice } from '@/types/auth';

interface OrdersIndexProps {
    orders: MemberOrderSummary[];
}

function orderStatusClasses(status: MemberOrderSummary['status']): string {
    if (status === 'picked_up') {
        return 'border-gym-accent/35 bg-gym-accent/12 text-gym-accent';
    }
    if (status === 'paid') {
        return 'border-sky-400/35 bg-sky-400/12 text-sky-300';
    }
    if (status === 'cancelled') {
        return 'border-gym-danger/35 bg-gym-danger/12 text-gym-danger';
    }
    return 'border-obsidian-orange/35 bg-obsidian-orange/15 text-obsidian-orange-light';
}

export default function OrdersIndex({ orders }: OrdersIndexProps) {
    return (
        <DashboardLayout title="Order History" homeHref="/dashboard" navItems={memberNavItems} activeSection="cart">
            <CartOrderTabs active="orders" />

            <section className="obsidian-portal-card rounded-2xl border border-white/15 bg-zinc-900/90 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-obsidian-orange-light uppercase">
                            Order History
                        </p>
                        <h2 className="mt-1 font-display text-3xl font-bold tracking-wide text-obsidian-ink uppercase">
                            Front-Desk Pickup Orders
                        </h2>
                        <p className="mt-1 text-sm text-obsidian-muted">
                            Track payment confirmation and pickup readiness for every product reservation.
                        </p>
                    </div>
                    <MagneticButton maxOffset={4}>
                        <Link
                            href="/store"
                            prefetch
                            cacheFor="30s"
                            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-obsidian-orange px-5 py-2.5 text-sm font-bold tracking-wide text-obsidian shadow-lg shadow-obsidian-orange/25 transition-[background-color,box-shadow] duration-200 hover:bg-obsidian-orange-light hover:shadow-[0_0_24px_rgba(249,115,22,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
                        >
                            Shop Products
                        </Link>
                    </MagneticButton>
                </div>
            </section>

            {orders.length === 0 ? (
                <section className="obsidian-portal-card mt-6 rounded-2xl border border-dashed border-white/15 bg-zinc-900/80 p-10 text-center">
                    <p className="font-display text-2xl font-bold tracking-wide text-obsidian-ink uppercase">
                        No Orders Yet
                    </p>
                    <p className="mt-1.5 text-sm text-obsidian-muted">
                        Place an order from Products to track its payment and pickup status here.
                    </p>
                </section>
            ) : (
                <section aria-label="Pickup order history" className="mt-6 flex flex-col gap-4">
                    {orders.map((order) => (
                        <article
                            key={order.id}
                            className="obsidian-portal-card rounded-2xl border border-white/15 bg-zinc-900/90 p-6"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                                <div>
                                    <h3 className="font-display text-2xl font-bold tracking-wide text-obsidian-ink uppercase">
                                        Order #{order.id}
                                    </h3>
                                    <p className="mt-0.5 text-xs tabular-nums text-obsidian-muted">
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
                                    <span className="font-display text-2xl font-bold tabular-nums text-obsidian-orange-light">
                                        {formatPrice(order.total_cents)}
                                    </span>
                                </div>
                            </div>

                            <ul className="mt-4 flex flex-col gap-2.5">
                                {order.items.map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/5 bg-zinc-950/65 px-3.5 py-2.5 text-sm"
                                    >
                                        <span className="text-obsidian-ink">
                                            <strong className="tabular-nums text-obsidian-orange-light">
                                                {item.quantity}×
                                            </strong>{' '}
                                            {item.product_name}
                                            {item.variant && (
                                                <span className="ml-1.5 text-xs text-obsidian-muted">
                                                    ({item.variant})
                                                </span>
                                            )}
                                        </span>
                                        <span className="font-medium tabular-nums text-obsidian-subtle">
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

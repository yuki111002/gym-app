import { Link } from '@inertiajs/react';

import CartOrderTabs from '@/components/CartOrderTabs';
import DashboardLayout from '@/layouts/DashboardLayout';
import { formatPhp } from '@/lib/currency';
import { memberNavItems } from '@/pages/Dashboard/Member';
import { type MemberOrderSummary, formatDateTime } from '@/types/auth';

interface OrdersIndexProps {
    orders: MemberOrderSummary[];
}

function getOrderStatusMeta(status: MemberOrderSummary['status']): {
    label: string;
    dotClass: string;
    textClass: string;
} {
    if (status === 'picked_up') {
        return { label: 'Picked up', dotClass: 'bg-[#4cc38a]', textClass: 'text-[#4cc38a]' };
    }
    if (status === 'paid') {
        return { label: 'Paid', dotClass: 'bg-[#60a5fa]', textClass: 'text-[#60a5fa]' };
    }
    if (status === 'cancelled') {
        return { label: 'Cancelled', dotClass: 'bg-[#e5484d]', textClass: 'text-[#e5484d]' };
    }
    return { label: 'Pending pickup', dotClass: 'bg-[#e5a93c]', textClass: 'text-[#e5a93c]' };
}

export default function OrdersIndex({ orders }: OrdersIndexProps) {
    return (
        <DashboardLayout title="Order History" homeHref="/dashboard" navItems={memberNavItems} activeSection="cart">
            <CartOrderTabs active="orders" />

            <div className="flex flex-col gap-4 border-b border-[#ededed]/[0.08] pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h2 className="text-xl font-medium tracking-[-0.01em] text-[#ededed]">Front-desk pickup orders</h2>
                    <p className="mt-1 text-sm text-[#a1a1a6]">
                        Track payment confirmation and pickup readiness for every product reservation
                    </p>
                </div>
                <Link
                    href="/store"
                    prefetch
                    cacheFor="30s"
                    className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-[#f97316] px-4 text-sm font-medium text-[#0f0f10] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#fb923c] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
                >
                    Shop products
                </Link>
            </div>

            {orders.length === 0 ? (
                <section className="mt-6 rounded-xl border border-dashed border-[#ededed]/[0.1] bg-[#19191b] p-10 text-center">
                    <p className="text-base font-medium text-[#ededed]">No orders yet</p>
                    <p className="mt-1 text-sm text-[#85858b]">
                        Place an order from Products to track its payment and pickup status here
                    </p>
                </section>
            ) : (
                <section aria-label="Pickup order history" className="mt-6 flex flex-col gap-4">
                    {orders.map((order) => {
                        const statusMeta = getOrderStatusMeta(order.status);
                        return (
                            <article
                                key={order.id}
                                className="rounded-xl border border-[#ededed]/[0.08] bg-[#19191b] p-5"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ededed]/[0.08] pb-4">
                                    <div>
                                        <h3 className="font-mono text-base font-medium tabular-nums text-[#ededed]">
                                            Order #{order.id}
                                        </h3>
                                        <p className="mt-0.5 font-mono text-xs tabular-nums text-[#85858b]">
                                            {formatDateTime(order.created_at)}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span
                                            className={`inline-flex items-center gap-1.5 text-xs font-medium ${statusMeta.textClass}`}
                                        >
                                            <span
                                                aria-hidden="true"
                                                className={`size-1.5 rounded-full ${statusMeta.dotClass}`}
                                            />
                                            <span>{statusMeta.label}</span>
                                        </span>
                                        <span className="font-mono text-base font-medium tabular-nums text-[#ededed]">
                                            {formatPhp(order.total_cents)}
                                        </span>
                                    </div>
                                </div>

                                <ul className="mt-3 divide-y divide-[#ededed]/[0.06]">
                                    {order.items.map((item) => (
                                        <li
                                            key={item.id}
                                            className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm first:pt-1 last:pb-0"
                                        >
                                            <span className="text-[#ededed]">
                                                <span className="mr-2 font-mono text-xs tabular-nums text-[#f97316]">
                                                    {item.quantity}×
                                                </span>
                                                <span>{item.product_name}</span>
                                                {item.variant && (
                                                    <span className="ml-2 text-xs text-[#85858b]">{item.variant}</span>
                                                )}
                                            </span>
                                            <span className="font-mono text-sm tabular-nums text-[#a1a1a6]">
                                                {formatPhp(item.line_total_cents)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </article>
                        );
                    })}
                </section>
            )}
        </DashboardLayout>
    );
}

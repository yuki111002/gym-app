import { Form, Link } from '@inertiajs/react';

import CartOrderTabs from '@/components/CartOrderTabs';
import MagneticButton from '@/components/MagneticButton';
import DashboardLayout from '@/layouts/DashboardLayout';
import { memberNavItems } from '@/pages/Dashboard/Member';
import { type CartLineItem, formatPrice } from '@/types/auth';

interface StoreCartProps {
    items: CartLineItem[];
    total_cents: number;
}

export default function StoreCart({ items, total_cents }: StoreCartProps) {
    return (
        <DashboardLayout title="Shopping Cart" homeHref="/dashboard" navItems={memberNavItems} activeSection="cart">
            <CartOrderTabs active="cart" />

            <section className="obsidian-portal-card rounded-2xl border border-white/15 bg-zinc-900/90 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-obsidian-orange-light uppercase">
                            Pay at Front Desk
                        </p>
                        <h2 className="mt-1 font-display text-3xl font-bold tracking-wide text-obsidian-ink uppercase">
                            Your Pickup Cart
                        </h2>
                        <p className="mt-1 text-sm text-obsidian-muted">
                            Adjust quantities before reserving your items for front-desk pickup.
                        </p>
                    </div>
                    <Link
                        href="/store"
                        prefetch
                        cacheFor="30s"
                        className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-zinc-200 transition-colors duration-150 hover:border-white/20 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange motion-reduce:transition-none"
                    >
                        Continue Shopping
                    </Link>
                </div>
            </section>

            {items.length === 0 ? (
                <section className="obsidian-portal-card mt-6 rounded-2xl border border-dashed border-white/15 bg-zinc-900/80 p-10 text-center">
                    <p className="font-display text-2xl font-bold tracking-wide text-obsidian-ink uppercase">
                        Your Cart Is Empty
                    </p>
                    <p className="mt-1.5 text-sm text-obsidian-muted">
                        Add merch or supplements from Products to place a front-desk pickup order.
                    </p>
                    <MagneticButton className="mt-5" maxOffset={4}>
                        <Link
                            href="/store"
                            prefetch
                            cacheFor="30s"
                            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-obsidian-orange px-5 py-2.5 text-sm font-bold tracking-wide text-obsidian shadow-lg shadow-obsidian-orange/25 transition-[background-color,box-shadow] duration-200 hover:bg-obsidian-orange-light hover:shadow-[0_0_24px_rgba(249,115,22,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
                        >
                            Browse Products
                        </Link>
                    </MagneticButton>
                </section>
            ) : (
                <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <section aria-label="Cart items" className="flex flex-col gap-3.5 lg:col-span-8">
                        {items.map((item) => (
                            <article
                                key={item.product_id}
                                className="obsidian-portal-card flex flex-col justify-between gap-4 rounded-2xl border border-white/15 bg-zinc-900/90 p-5 sm:flex-row sm:items-center"
                            >
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold tracking-[0.16em] text-obsidian-orange-light uppercase">
                                        {item.category}
                                    </p>
                                    <h3 className="mt-0.5 font-display text-2xl font-bold tracking-wide text-obsidian-ink uppercase">
                                        {item.name}
                                    </h3>
                                    {item.variant && <p className="text-xs text-obsidian-muted">{item.variant}</p>}
                                    <p className="mt-1.5 text-sm tabular-nums text-obsidian-subtle">
                                        {formatPrice(item.unit_price_cents)} each · {item.stock} available
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-3">
                                    <div className="flex items-center gap-1.5">
                                        <Form action={`/cart/items/${item.product_id}`} method="patch">
                                            {({ processing }) => (
                                                <>
                                                    <input type="hidden" name="quantity" value={item.quantity - 1} />
                                                    <button
                                                        type="submit"
                                                        disabled={processing}
                                                        aria-label={`Decrease quantity for ${item.name}`}
                                                        className="inline-flex size-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-zinc-950/80 font-bold text-white transition-colors duration-150 hover:border-obsidian-orange/60 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange disabled:opacity-45"
                                                    >
                                                        −
                                                    </button>
                                                </>
                                            )}
                                        </Form>

                                        <span className="min-w-8 text-center text-sm font-bold tabular-nums text-white">
                                            {item.quantity}
                                        </span>

                                        <Form action={`/cart/items/${item.product_id}`} method="patch">
                                            {({ processing }) => (
                                                <>
                                                    <input type="hidden" name="quantity" value={item.quantity + 1} />
                                                    <button
                                                        type="submit"
                                                        disabled={processing || item.quantity >= item.stock}
                                                        aria-label={`Increase quantity for ${item.name}`}
                                                        className="inline-flex size-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-zinc-950/80 font-bold text-white transition-colors duration-150 hover:border-obsidian-orange/60 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange disabled:cursor-not-allowed disabled:opacity-45"
                                                    >
                                                        +
                                                    </button>
                                                </>
                                            )}
                                        </Form>
                                    </div>

                                    <p className="min-w-20 text-right font-display text-2xl font-bold tabular-nums text-obsidian-ink">
                                        {formatPrice(item.line_total_cents)}
                                    </p>

                                    <Form action={`/cart/items/${item.product_id}`} method="delete">
                                        {({ processing }) => (
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="min-h-11 cursor-pointer rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-obsidian-muted transition-colors duration-150 hover:border-gym-danger/50 hover:bg-gym-danger/10 hover:text-gym-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange disabled:opacity-45"
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </Form>
                                </div>
                            </article>
                        ))}
                    </section>

                    <aside className="obsidian-portal-card h-fit rounded-2xl border border-white/15 bg-zinc-900/90 p-6 lg:col-span-4">
                        <p className="text-xs font-semibold tracking-[0.2em] text-obsidian-muted uppercase">
                            Order Summary
                        </p>
                        <div className="mt-4 flex items-baseline justify-between border-b border-white/10 pb-4">
                            <span className="text-sm text-obsidian-subtle">Total due at desk</span>
                            <span className="font-display text-4xl font-bold tabular-nums text-obsidian-orange-light">
                                {formatPrice(total_cents)}
                            </span>
                        </div>
                        <p className="mt-4 text-xs leading-relaxed text-obsidian-muted">
                            No online card payment required. Placing your order reserves stock immediately under pending
                            status until you pay and pick up at reception.
                        </p>

                        <Form action="/orders" method="post" className="mt-6">
                            {({ errors, processing }) => (
                                <>
                                    {errors.cart && (
                                        <p role="alert" className="mb-3 text-sm text-gym-danger">
                                            {errors.cart}
                                        </p>
                                    )}
                                    <MagneticButton className="w-full" maxOffset={4}>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="min-h-12 w-full cursor-pointer rounded-xl bg-obsidian-orange px-5 py-3 text-base font-bold tracking-wide text-obsidian shadow-lg shadow-obsidian-orange/25 transition-[background-color,box-shadow] duration-200 hover:bg-obsidian-orange-light hover:shadow-[0_0_24px_rgba(249,115,22,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                                        >
                                            {processing ? 'Placing order...' : 'Place Pickup Order'}
                                        </button>
                                    </MagneticButton>
                                </>
                            )}
                        </Form>
                    </aside>
                </div>
            )}
        </DashboardLayout>
    );
}

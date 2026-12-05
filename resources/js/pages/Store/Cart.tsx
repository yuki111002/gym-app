import { Form, Link } from '@inertiajs/react';

import DashboardLayout from '@/layouts/DashboardLayout';
import { memberNavItems } from '@/pages/Dashboard/Member';
import { type CartLineItem, formatPrice } from '@/types/auth';

interface StoreCartProps {
    items: CartLineItem[];
    total_cents: number;
}

export default function StoreCart({ items, total_cents }: StoreCartProps) {
    return (
        <DashboardLayout
            title="Shopping Cart"
            portalLabel="Member Portal"
            homeHref="/dashboard"
            navItems={memberNavItems}
            activeSection="store"
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold tracking-widest text-gym-primary uppercase">
                        Pay at Front Desk
                    </p>
                    <h2 className="mt-1 font-display text-3xl font-bold tracking-wide text-gym-ink uppercase">
                        Your Pickup Cart
                    </h2>
                </div>
                <Link
                    href="/store"
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-gym-border bg-gym-card px-4 py-2 text-sm font-semibold text-gym-ink hover:border-gym-primary/60"
                >
                    Continue Shopping
                </Link>
            </div>

            {items.length === 0 ? (
                <section className="mt-6 rounded-2xl border border-dashed border-gym-border bg-gym-surface p-10 text-center">
                    <p className="font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                        Your Cart Is Empty
                    </p>
                    <p className="mt-1 text-sm text-gym-subtle">
                        Add merch or supplements from the storefront to place a front-desk pickup order.
                    </p>
                    <Link
                        href="/store"
                        className="mt-5 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-gym-primary px-5 py-2.5 text-sm font-bold text-gym-on-primary hover:bg-gym-primary-hover"
                    >
                        Browse Storefront
                    </Link>
                </section>
            ) : (
                <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <section className="flex flex-col gap-3 lg:col-span-8">
                        {items.map((item) => (
                            <article
                                key={item.product_id}
                                className="flex flex-col justify-between gap-4 rounded-2xl border border-gym-border bg-gym-surface p-5 sm:flex-row sm:items-center"
                            >
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold tracking-wider text-gym-primary uppercase">
                                        {item.category}
                                    </p>
                                    <h3 className="mt-0.5 font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                                        {item.name}
                                    </h3>
                                    {item.variant && <p className="text-xs text-gym-subtle">{item.variant}</p>}
                                    <p className="mt-1.5 text-sm tabular-nums text-gym-subtle">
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
                                                        className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg border border-gym-border bg-gym-card font-bold text-gym-ink hover:border-gym-primary/60 disabled:opacity-50"
                                                    >
                                                        −
                                                    </button>
                                                </>
                                            )}
                                        </Form>

                                        <span className="min-w-8 text-center text-sm font-bold tabular-nums text-gym-ink">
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
                                                        className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg border border-gym-border bg-gym-card font-bold text-gym-ink hover:border-gym-primary/60 disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        +
                                                    </button>
                                                </>
                                            )}
                                        </Form>
                                    </div>

                                    <p className="min-w-20 text-right font-display text-2xl font-bold tabular-nums text-gym-ink">
                                        {formatPrice(item.line_total_cents)}
                                    </p>

                                    <Form action={`/cart/items/${item.product_id}`} method="delete">
                                        {({ processing }) => (
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="min-h-10 cursor-pointer rounded-lg border border-gym-border bg-gym-canvas px-3 py-1.5 text-xs font-semibold text-gym-subtle hover:border-gym-danger/60 hover:text-gym-danger disabled:opacity-50"
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </Form>
                                </div>
                            </article>
                        ))}
                    </section>

                    <aside className="h-fit rounded-2xl border border-gym-border bg-gym-surface p-6 shadow-lg shadow-black/25 lg:col-span-4">
                        <p className="text-xs font-semibold tracking-widest text-gym-subtle uppercase">Order Summary</p>
                        <div className="mt-4 flex items-baseline justify-between border-b border-gym-border pb-4">
                            <span className="text-sm text-gym-subtle">Total due at desk</span>
                            <span className="font-display text-4xl font-bold tabular-nums text-gym-primary">
                                {formatPrice(total_cents)}
                            </span>
                        </div>
                        <p className="mt-4 text-xs leading-relaxed text-gym-subtle">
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
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="min-h-12 w-full cursor-pointer rounded-lg bg-gym-primary px-5 py-3 text-base font-bold tracking-wide text-gym-on-primary shadow-md shadow-gym-primary/20 transition-colors duration-150 hover:bg-gym-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {processing ? 'Placing order...' : 'Place Pickup Order'}
                                    </button>
                                </>
                            )}
                        </Form>
                    </aside>
                </div>
            )}
        </DashboardLayout>
    );
}

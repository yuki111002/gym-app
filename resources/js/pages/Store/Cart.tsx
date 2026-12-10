import { Form, Link } from '@inertiajs/react';

import CartOrderTabs from '@/components/CartOrderTabs';
import DashboardLayout from '@/layouts/DashboardLayout';
import { formatPhp } from '@/lib/currency';
import { memberNavItems } from '@/pages/Dashboard/Member';
import type { CartLineItem } from '@/types/auth';

interface StoreCartProps {
    items: CartLineItem[];
    total_cents: number;
}

export default function StoreCart({ items, total_cents }: StoreCartProps) {
    return (
        <DashboardLayout title="Cart" homeHref="/dashboard" navItems={memberNavItems} activeSection="cart">
            <CartOrderTabs active="cart" />

            <div className="flex flex-col gap-4 border-b border-[#ededed]/[0.08] pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h2 className="text-xl font-medium tracking-[-0.01em] text-[#ededed]">Pickup cart</h2>
                    <p className="mt-1 text-sm text-[#a1a1a6]">
                        Adjust quantities before reserving items for front-desk payment and pickup
                    </p>
                </div>
                <Link
                    href="/store"
                    prefetch
                    cacheFor="30s"
                    className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-[#ededed]/[0.08] bg-[#19191b] px-3.5 text-sm font-medium text-[#a1a1a6] transition-colors duration-150 hover:border-[#ededed]/[0.16] hover:bg-[#232325] hover:text-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                >
                    Continue shopping
                </Link>
            </div>

            {items.length === 0 ? (
                <section className="mt-6 rounded-xl border border-dashed border-[#ededed]/[0.1] bg-[#19191b] p-10 text-center">
                    <p className="text-base font-medium text-[#ededed]">Your cart is empty</p>
                    <p className="mt-1 text-sm text-[#85858b]">
                        Add apparel or supplements from Products to reserve a front-desk pickup order
                    </p>
                    <div className="mt-5">
                        <Link
                            href="/store"
                            prefetch
                            cacheFor="30s"
                            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#f97316] px-5 text-sm font-medium text-[#0f0f10] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#fb923c] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
                        >
                            Browse products
                        </Link>
                    </div>
                </section>
            ) : (
                <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <section
                        aria-label="Cart items"
                        className="divide-y divide-[#ededed]/[0.08] rounded-xl border border-[#ededed]/[0.08] bg-[#19191b] lg:col-span-8"
                    >
                        {items.map((item) => (
                            <article
                                key={item.product_id}
                                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                            >
                                <div className="min-w-0">
                                    <p className="text-xs text-[#85858b]">
                                        {item.category === 'supplement' ? 'Supplement' : 'Merch'}
                                    </p>
                                    <h3 className="mt-0.5 text-base font-medium text-[#ededed]">{item.name}</h3>
                                    {item.variant && <p className="text-xs text-[#85858b]">{item.variant}</p>}
                                    <p className="mt-1 font-mono text-xs tabular-nums text-[#a1a1a6]">
                                        {formatPhp(item.unit_price_cents)} each · {item.stock} available
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-3">
                                    <div className="flex items-center gap-1">
                                        <Form action={`/cart/items/${item.product_id}`} method="patch">
                                            {({ processing }) => (
                                                <>
                                                    <input type="hidden" name="quantity" value={item.quantity - 1} />
                                                    <button
                                                        type="submit"
                                                        disabled={processing}
                                                        aria-label={`Decrease quantity for ${item.name}`}
                                                        className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-[#ededed]/[0.08] bg-[#141415] font-mono text-sm text-[#ededed] transition-colors duration-150 hover:border-[#ededed]/[0.2] hover:bg-[#232325] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316] disabled:opacity-40"
                                                    >
                                                        −
                                                    </button>
                                                </>
                                            )}
                                        </Form>

                                        <span className="min-w-8 text-center font-mono text-sm font-medium tabular-nums text-[#ededed]">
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
                                                        className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-[#ededed]/[0.08] bg-[#141415] font-mono text-sm text-[#ededed] transition-colors duration-150 hover:border-[#ededed]/[0.2] hover:bg-[#232325] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316] disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        +
                                                    </button>
                                                </>
                                            )}
                                        </Form>
                                    </div>

                                    <p className="min-w-24 text-right font-mono text-base font-medium tabular-nums text-[#ededed]">
                                        {formatPhp(item.line_total_cents)}
                                    </p>

                                    <Form action={`/cart/items/${item.product_id}`} method="delete">
                                        {({ processing }) => (
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-[#ededed]/[0.08] bg-transparent px-3 text-xs font-medium text-[#85858b] transition-colors duration-150 hover:border-[#e5484d]/40 hover:text-[#e5484d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316] disabled:opacity-40"
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </Form>
                                </div>
                            </article>
                        ))}
                    </section>

                    <aside className="h-fit rounded-xl border border-[#ededed]/[0.08] bg-[#19191b] p-6 lg:col-span-4">
                        <h3 className="text-sm font-medium text-[#ededed]">Order summary</h3>
                        <div className="mt-4 flex items-baseline justify-between border-b border-[#ededed]/[0.08] pb-4">
                            <span className="text-sm text-[#a1a1a6]">Total due at desk</span>
                            <span className="font-mono text-2xl font-medium tracking-[-0.02em] tabular-nums text-[#ededed]">
                                {formatPhp(total_cents)}
                            </span>
                        </div>
                        <p className="mt-4 text-xs leading-relaxed text-[#85858b]">
                            No online card payment required. Placing your order holds stock under pending status until
                            you pay and pick up at reception.
                        </p>

                        <Form action="/orders" method="post" className="mt-6">
                            {({ errors, processing }) => (
                                <>
                                    {errors.cart && (
                                        <p role="alert" className="mb-3 text-sm text-[#e5484d]">
                                            {errors.cart}
                                        </p>
                                    )}
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="flex h-10 w-full cursor-pointer items-center justify-center rounded-lg bg-[#f97316] px-5 text-sm font-medium text-[#0f0f10] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#fb923c] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
                                    >
                                        {processing ? 'Placing order' : 'Place pickup order'}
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

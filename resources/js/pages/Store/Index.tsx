import { Form, Head, Link, router, usePage } from '@inertiajs/react';

import DashboardLayout from '@/layouts/DashboardLayout';
import { memberNavItems } from '@/pages/Dashboard/Member';
import { personnelNavItems } from '@/pages/Dashboard/Personnel';
import {
    type AppliedStoreFilters,
    type CategoryCounts,
    type ProductItem,
    type SharedProps,
    formatPrice,
} from '@/types/auth';

interface StoreIndexProps {
    products: ProductItem[];
    counts: CategoryCounts;
    filters: AppliedStoreFilters;
    cart_count: number;
}

const categoryTabs: { id: keyof CategoryCounts; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'merch', label: 'Merch' },
    { id: 'supplement', label: 'Supplements' },
];

export default function StoreIndex({ products, counts, filters, cart_count }: StoreIndexProps) {
    const { auth, name, status } = usePage<SharedProps>().props;
    const user = auth.user;
    const isMember = user?.role === 'member';
    const isPersonnel = user?.role === 'personnel';

    function selectCategory(category: keyof CategoryCounts) {
        const params: Record<string, string> = {};
        if (category !== 'all') {
            params.category = category;
        }
        router.get('/store', params, { preserveState: true, replace: true });
    }

    const storeBody = (
        <>
            <section className="rounded-2xl border border-gym-border bg-gym-surface p-6 shadow-lg shadow-black/25">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-widest text-gym-primary uppercase">
                            Merch & Supplements
                        </p>
                        <h2 className="mt-1 font-display text-3xl font-bold tracking-wide text-gym-ink uppercase">
                            GymBro Storefront
                        </h2>
                        <p className="mt-1 text-sm text-gym-subtle">
                            Reserve apparel and supplements online and pay at the front desk when you pick up.
                        </p>
                    </div>

                    {isMember && (
                        <div className="flex flex-wrap items-center gap-2">
                            <Link
                                href="/cart"
                                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-gym-primary px-4 py-2 text-sm font-bold tracking-wide text-gym-on-primary shadow-md shadow-gym-primary/20 transition-colors duration-150 hover:bg-gym-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary"
                            >
                                <span>Cart</span>
                                <span className="rounded-full bg-black/15 px-2 py-0.5 text-xs tabular-nums">
                                    {cart_count}
                                </span>
                            </Link>
                            <Link
                                href="/orders"
                                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-gym-border bg-gym-card px-4 py-2 text-sm font-semibold text-gym-ink transition-colors duration-150 hover:border-gym-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary"
                            >
                                My Orders
                            </Link>
                        </div>
                    )}
                </div>

                <div
                    role="tablist"
                    aria-label="Filter products by category"
                    className="mt-5 flex flex-wrap gap-2 border-t border-gym-border pt-5"
                >
                    {categoryTabs.map((tab) => {
                        const active = filters.category === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => selectCategory(tab.id)}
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
            </section>

            {products.length === 0 ? (
                <section className="mt-6 rounded-2xl border border-dashed border-gym-border bg-gym-surface p-10 text-center">
                    <p className="font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                        No Products Found
                    </p>
                    <p className="mt-1 text-sm text-gym-subtle">
                        Check back soon or switch categories to browse available inventory.
                    </p>
                </section>
            ) : (
                <section
                    aria-label="Store products"
                    className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
                >
                    {products.map((product) => {
                        const outOfStock = product.stock <= 0;
                        const isSupplement = product.category === 'supplement';

                        return (
                            <article
                                key={product.id}
                                className="flex flex-col justify-between rounded-2xl border border-gym-border bg-gym-surface p-6 shadow-lg shadow-black/25 transition-colors duration-150 hover:border-gym-primary/60 motion-reduce:transition-none"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ${
                                                isSupplement
                                                    ? 'bg-gym-accent/15 text-gym-accent ring-1 ring-gym-accent/40'
                                                    : 'bg-gym-primary/15 text-gym-primary-hover ring-1 ring-gym-primary/40'
                                            }`}
                                        >
                                            {product.category}
                                        </span>
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                                                outOfStock
                                                    ? 'bg-gym-danger/15 text-gym-danger'
                                                    : 'bg-gym-canvas/80 text-gym-subtle'
                                            }`}
                                        >
                                            {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
                                        </span>
                                    </div>

                                    <h3 className="mt-4 font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                                        {product.name}
                                    </h3>

                                    {product.variant && (
                                        <p className="mt-1 text-xs font-semibold tracking-wider text-gym-subtle uppercase">
                                            {product.variant}
                                        </p>
                                    )}

                                    <p className="mt-3 font-display text-3xl font-bold tabular-nums text-gym-primary">
                                        {formatPrice(product.price_cents)}
                                    </p>

                                    {product.description && (
                                        <p className="mt-2.5 text-sm leading-relaxed text-gym-subtle">
                                            {product.description}
                                        </p>
                                    )}
                                </div>

                                <div className="mt-6">
                                    {!user ? (
                                        <Link
                                            href="/login"
                                            className="flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg border border-gym-primary/60 bg-gym-primary/15 px-4 py-2 text-sm font-semibold text-gym-primary-hover transition-colors duration-150 hover:bg-gym-primary hover:text-gym-on-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary"
                                        >
                                            Sign in to add to cart
                                        </Link>
                                    ) : isMember ? (
                                        <Form action="/cart/items" method="post">
                                            {({ errors, processing }) => (
                                                <>
                                                    <input type="hidden" name="product_id" value={product.id} />
                                                    <input type="hidden" name="quantity" value={1} />
                                                    {errors.quantity && (
                                                        <p role="alert" className="mb-2 text-xs text-gym-danger">
                                                            {errors.quantity}
                                                        </p>
                                                    )}
                                                    <button
                                                        type="submit"
                                                        disabled={processing || outOfStock}
                                                        className="min-h-11 w-full cursor-pointer rounded-lg bg-gym-primary px-4 py-2 text-sm font-bold tracking-wide text-gym-on-primary shadow-md shadow-gym-primary/20 transition-colors duration-150 hover:bg-gym-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        {outOfStock
                                                            ? 'Out of Stock'
                                                            : processing
                                                              ? 'Adding...'
                                                              : 'Add to Cart'}
                                                    </button>
                                                </>
                                            )}
                                        </Form>
                                    ) : (
                                        <Link
                                            href="/personnel/inventory"
                                            className="flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg border border-gym-border bg-gym-card px-4 py-2 text-sm font-semibold text-gym-ink hover:border-gym-primary/60"
                                        >
                                            Manage in Inventory
                                        </Link>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </section>
            )}
        </>
    );

    if (user) {
        return (
            <DashboardLayout
                title="Storefront"
                portalLabel={isPersonnel ? 'Personnel Console' : 'Member Portal'}
                homeHref={isPersonnel ? '/personnel/dashboard' : '/dashboard'}
                navItems={isPersonnel ? personnelNavItems : memberNavItems}
                activeSection={isPersonnel ? 'inventory' : 'store'}
            >
                {storeBody}
            </DashboardLayout>
        );
    }

    return (
        <div className="min-h-screen bg-gym-canvas font-sans text-gym-ink">
            <Head title="GymBro Store" />
            <header className="sticky top-0 z-20 border-b border-gym-border bg-gym-surface/95 backdrop-blur-sm">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
                    <Link
                        href="/store"
                        className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary"
                    >
                        <span className="flex size-10 items-center justify-center rounded-lg bg-gym-primary text-gym-on-primary">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="size-5"
                                aria-hidden="true"
                            >
                                <path d="M6.5 6.5h11" />
                                <path d="M6.5 17.5h11" />
                                <path d="M3 10v4" />
                                <path d="M6.5 8v8" />
                                <path d="M17.5 8v8" />
                                <path d="M21 10v4" />
                                <path d="M6.5 12h11" />
                            </svg>
                        </span>
                        <span className="font-display text-2xl font-bold tracking-wide uppercase">
                            {name || 'GymBro'}
                        </span>
                    </Link>

                    <div className="flex items-center gap-2">
                        <Link
                            href="/login"
                            className="inline-flex min-h-11 items-center rounded-lg border border-gym-border bg-gym-card px-4 py-2 text-sm font-semibold text-gym-ink hover:border-gym-primary/60"
                        >
                            Sign In
                        </Link>
                        <Link
                            href="/register"
                            className="inline-flex min-h-11 items-center rounded-lg bg-gym-primary px-4 py-2 text-sm font-bold text-gym-on-primary hover:bg-gym-primary-hover"
                        >
                            Join Now
                        </Link>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
                {status && (
                    <div
                        role="status"
                        className="mb-6 rounded-xl border border-gym-accent/40 bg-gym-accent/15 px-4 py-3 text-sm font-medium text-gym-accent"
                    >
                        {status}
                    </div>
                )}
                {storeBody}
            </main>
        </div>
    );
}

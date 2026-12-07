import { Form, Head, Link, router, usePage } from '@inertiajs/react';

import MagneticButton from '@/components/MagneticButton';
import { handleSpotlightLeave, handleSpotlightMove } from '@/components/spotlight';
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
    const brandName = name && name !== 'Laravel' ? name : 'GymBro';

    function selectCategory(category: keyof CategoryCounts) {
        const params: Record<string, string> = {};
        if (category !== 'all') {
            params.category = category;
        }
        router.get('/store', params, { preserveState: true, replace: true });
    }

    const storeBody = (
        <>
            <section className="obsidian-portal-card rounded-2xl border border-white/15 bg-zinc-900/90 p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-obsidian-orange-light uppercase">
                            Merch &amp; Supplements
                        </p>
                        <h2 className="mt-1 font-display text-3xl font-bold tracking-wide text-obsidian-ink uppercase">
                            {brandName} Storefront
                        </h2>
                        <p className="mt-1 text-sm text-obsidian-muted">
                            Reserve apparel and supplements online and pay at the front desk when you pick up.
                        </p>
                    </div>

                    {isMember && (
                        <div className="flex flex-wrap items-center gap-2.5">
                            <MagneticButton maxOffset={4}>
                                <Link
                                    href="/cart"
                                    className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-obsidian-orange px-4 py-2 text-sm font-bold tracking-wide text-obsidian shadow-lg shadow-obsidian-orange/25 transition-[background-color,box-shadow] duration-200 hover:bg-obsidian-orange-light hover:shadow-[0_0_24px_rgba(249,115,22,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
                                >
                                    <span>Cart</span>
                                    <span className="rounded-full bg-black/20 px-2 py-0.5 text-xs tabular-nums">
                                        {cart_count}
                                    </span>
                                </Link>
                            </MagneticButton>
                            <Link
                                href="/orders"
                                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-zinc-200 transition-colors duration-150 hover:border-white/20 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange motion-reduce:transition-none"
                            >
                                My Orders
                            </Link>
                        </div>
                    )}
                </div>

                <div
                    role="tablist"
                    aria-label="Filter products by category"
                    className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-5"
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
                                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange motion-reduce:transition-none ${
                                    active
                                        ? 'bg-obsidian-orange text-obsidian shadow-sm shadow-obsidian-orange/25'
                                        : 'border border-white/10 bg-white/[0.04] text-obsidian-muted hover:border-white/20 hover:bg-white/[0.08] hover:text-white'
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                                        active ? 'bg-black/20 text-obsidian' : 'bg-zinc-950/80 text-zinc-300'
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
                <section className="obsidian-portal-card mt-6 rounded-2xl border border-dashed border-white/15 bg-zinc-900/80 p-10 text-center">
                    <p className="font-display text-2xl font-bold tracking-wide text-obsidian-ink uppercase">
                        No Products Found
                    </p>
                    <p className="mt-1.5 text-sm text-obsidian-muted">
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
                                onPointerMove={handleSpotlightMove}
                                onPointerLeave={handleSpotlightLeave}
                                onPointerCancel={handleSpotlightLeave}
                                className="obsidian-spotlight-banner flex flex-col justify-between rounded-2xl border border-white/15 bg-zinc-900/90 p-6"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ${
                                                isSupplement
                                                    ? 'bg-gym-accent/15 text-gym-accent ring-1 ring-gym-accent/35'
                                                    : 'bg-obsidian-orange/15 text-obsidian-orange-light ring-1 ring-obsidian-orange/35'
                                            }`}
                                        >
                                            {product.category}
                                        </span>
                                        <span
                                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                                                outOfStock
                                                    ? 'border-gym-danger/35 bg-gym-danger/12 text-gym-danger'
                                                    : 'border-white/10 bg-zinc-950/80 text-obsidian-subtle'
                                            }`}
                                        >
                                            {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
                                        </span>
                                    </div>

                                    <h3 className="mt-4 font-display text-2xl font-bold tracking-wide text-obsidian-ink uppercase">
                                        {product.name}
                                    </h3>

                                    {product.variant && (
                                        <p className="mt-1 text-xs font-semibold tracking-wider text-obsidian-muted uppercase">
                                            {product.variant}
                                        </p>
                                    )}

                                    <p className="mt-3 font-display text-3xl font-bold tabular-nums text-obsidian-orange-light">
                                        {formatPrice(product.price_cents)}
                                    </p>

                                    {product.description && (
                                        <p className="mt-2.5 text-sm leading-relaxed text-obsidian-subtle">
                                            {product.description}
                                        </p>
                                    )}
                                </div>

                                <div className="mt-6">
                                    {!user ? (
                                        <Link
                                            href="/login"
                                            className="flex min-h-11 w-full cursor-pointer items-center justify-center rounded-xl border border-obsidian-orange/50 bg-obsidian-orange/12 px-4 py-2 text-sm font-semibold text-obsidian-orange-light transition-colors duration-150 hover:bg-obsidian-orange hover:text-obsidian focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange motion-reduce:transition-none"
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
                                                        className="min-h-11 w-full cursor-pointer rounded-xl bg-obsidian-orange px-4 py-2.5 text-sm font-bold tracking-wide text-obsidian shadow-lg shadow-obsidian-orange/25 transition-[background-color,box-shadow] duration-200 hover:bg-obsidian-orange-light hover:shadow-[0_0_22px_rgba(249,115,22,0.4)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none motion-reduce:transition-none"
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
                                            className="flex min-h-11 w-full cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-zinc-200 transition-colors duration-150 hover:border-obsidian-orange/50 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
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
                homeHref={isPersonnel ? '/personnel/dashboard' : '/dashboard'}
                navItems={isPersonnel ? personnelNavItems : memberNavItems}
                activeSection={isPersonnel ? 'inventory' : 'store'}
            >
                {storeBody}
            </DashboardLayout>
        );
    }

    return (
        <div className="min-h-screen bg-obsidian font-sans text-obsidian-ink selection:bg-obsidian-orange selection:text-obsidian">
            <Head title={`${brandName} Store`} />
            <header className="sticky top-0 z-20 border-b border-white/10 bg-obsidian/90 backdrop-blur-md">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
                    <Link
                        href="/"
                        className="flex items-center gap-3 rounded-full pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                    >
                        <span className="flex size-10 items-center justify-center rounded-xl bg-obsidian-orange text-obsidian shadow-md shadow-obsidian-orange/25">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.3"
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
                        <span className="font-display text-2xl font-bold tracking-wider uppercase">{brandName}</span>
                    </Link>

                    <div className="flex items-center gap-2">
                        <Link
                            href="/login"
                            className="inline-flex min-h-11 items-center rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-zinc-200 transition-colors duration-150 hover:border-white/20 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                        >
                            Sign In
                        </Link>
                        <MagneticButton maxOffset={4}>
                            <Link
                                href="/register"
                                className="inline-flex min-h-11 items-center rounded-full bg-obsidian-orange px-5 py-2 text-sm font-semibold text-obsidian shadow-md shadow-obsidian-orange/25 transition-[background-color,box-shadow] duration-200 hover:bg-obsidian-orange-light hover:shadow-[0_0_20px_rgba(249,115,22,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                            >
                                Join today
                            </Link>
                        </MagneticButton>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
                {status && (
                    <div
                        role="status"
                        className="mb-6 rounded-xl border border-gym-accent/40 bg-gym-accent/12 px-4 py-3 text-sm font-medium text-gym-accent"
                    >
                        {status}
                    </div>
                )}
                {storeBody}
            </main>
        </div>
    );
}

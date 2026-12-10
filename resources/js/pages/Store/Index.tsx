import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import DashboardLayout from '@/layouts/DashboardLayout';
import { formatPhp } from '@/lib/currency';
import { memberNavItems } from '@/pages/Dashboard/Member';
import { personnelNavItems } from '@/pages/Dashboard/Personnel';
import type { AppliedStoreFilters, CategoryCounts, ProductItem, SharedProps } from '@/types/auth';

interface StoreIndexProps {
    products: ProductItem[];
    counts: CategoryCounts;
    filters: AppliedStoreFilters;
}

const categoryTabs: { id: keyof CategoryCounts; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'merch', label: 'Merch' },
    { id: 'supplement', label: 'Supplements' },
];

export default function StoreIndex({ products, counts, filters }: StoreIndexProps) {
    const { auth, name, status } = usePage<SharedProps>().props;
    const user = auth.user;
    const isMember = user?.role === 'member';
    const isPersonnel = user?.role === 'personnel';
    const brandName = name && name !== 'Laravel' ? name : 'GymBro';

    const [mutatingProductId, setMutatingProductId] = useState<number | null>(null);
    const [recentlyAddedId, setRecentlyAddedId] = useState<number | null>(null);
    const [itemError, setItemError] = useState<{ productId: number; message: string } | null>(null);
    const addedTimerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (addedTimerRef.current !== null) {
                window.clearTimeout(addedTimerRef.current);
            }
        };
    }, []);

    function selectCategory(category: keyof CategoryCounts) {
        const params: Record<string, string> = {};
        if (category !== 'all') {
            params.category = category;
        }
        router.get('/store', params, { preserveState: true, replace: true });
    }

    function handleAddToCart(productId: number) {
        if (mutatingProductId !== null) return;

        setItemError(null);
        setMutatingProductId(productId);

        router.post(
            '/cart/items',
            { product_id: productId, quantity: 1 },
            {
                preserveScroll: true,
                onSuccess: () => {
                    router.flushAll();
                    setRecentlyAddedId(productId);
                    if (addedTimerRef.current !== null) {
                        window.clearTimeout(addedTimerRef.current);
                    }
                    addedTimerRef.current = window.setTimeout(() => {
                        setRecentlyAddedId((prev) => (prev === productId ? null : prev));
                    }, 1600);
                },
                onError: (errors) => {
                    const message =
                        typeof errors.quantity === 'string'
                            ? errors.quantity
                            : typeof errors.product_id === 'string'
                              ? errors.product_id
                              : 'Unable to add item to cart.';
                    setItemError({ productId, message });
                },
                onFinish: () => {
                    setMutatingProductId(null);
                },
            },
        );
    }

    const storeBody = (
        <div className="space-y-6">
            {/* Quiet Header + Category Filter Bar */}
            <div className="flex flex-col gap-4 border-b border-[#ededed]/[0.08] pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h2 className="text-xl font-medium tracking-[-0.01em] text-[#ededed]">{brandName} products</h2>
                    <p className="mt-1 text-sm text-[#a1a1a6]">
                        Reserve gym apparel and supplements online and pay at reception on pickup
                    </p>
                </div>

                <div
                    role="tablist"
                    aria-label="Filter products by category"
                    className="inline-flex w-fit items-center gap-1 rounded-lg border border-[#ededed]/[0.08] bg-[#19191b] p-1"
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
                                className={`inline-flex h-8 cursor-pointer items-center gap-2 rounded-md px-3 text-sm transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316] motion-reduce:transition-none ${
                                    active
                                        ? 'bg-[#232325] font-medium text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                                        : 'font-normal text-[#a1a1a6] hover:text-[#ededed]'
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={`font-mono text-xs tabular-nums ${
                                        active ? 'text-[#f97316]' : 'text-[#85858b]'
                                    }`}
                                >
                                    {counts[tab.id]}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {products.length === 0 ? (
                <section className="rounded-xl border border-dashed border-[#ededed]/[0.1] bg-[#19191b] p-10 text-center">
                    <p className="text-base font-medium text-[#ededed]">No products found</p>
                    <p className="mt-1 text-sm text-[#85858b]">
                        Switch categories or check back when reception restocks
                    </p>
                </section>
            ) : (
                <section
                    aria-label="Products catalog"
                    className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3"
                >
                    {products.map((product) => {
                        const outOfStock = product.stock <= 0;
                        const isSupplement = product.category === 'supplement';
                        const isAddingThis = mutatingProductId === product.id;
                        const isRecentlyAdded = recentlyAddedId === product.id;
                        const errorForThis = itemError?.productId === product.id ? itemError.message : null;
                        const imageUrl =
                            product.image_url ??
                            (isSupplement
                                ? '/images/products/whey-protein-isolate.webp'
                                : '/images/products/oversized-pump-tee.webp');

                        return (
                            <article
                                key={product.id}
                                className="flex h-full flex-col justify-between overflow-hidden rounded-xl border border-[#ededed]/[0.08] bg-[#19191b] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#ededed]/[0.16]"
                            >
                                <div>
                                    <div className="relative aspect-[4/3] overflow-hidden border-b border-[#ededed]/[0.06] bg-[#141415]">
                                        <img
                                            src={imageUrl}
                                            alt={product.name}
                                            width={800}
                                            height={600}
                                            loading="lazy"
                                            decoding="async"
                                            className="h-full w-full object-cover"
                                        />
                                        <div
                                            aria-hidden="true"
                                            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#19191b] to-transparent"
                                        />
                                    </div>

                                    <div className="p-5 pb-0">
                                        <div className="flex items-center justify-between gap-2 text-xs">
                                            <span className="text-[#85858b]">
                                                {isSupplement ? 'Supplement' : 'Merch'}
                                            </span>
                                            <span
                                                className={`font-mono tabular-nums ${
                                                    outOfStock ? 'text-[#e5484d]' : 'text-[#85858b]'
                                                }`}
                                            >
                                                {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
                                            </span>
                                        </div>

                                        <div className="mt-2 flex items-baseline justify-between gap-3">
                                            <h3 className="text-base font-medium text-[#ededed]">{product.name}</h3>
                                            <span className="shrink-0 font-mono text-base font-medium tabular-nums text-[#ededed]">
                                                {formatPhp(product.price_cents)}
                                            </span>
                                        </div>

                                        {product.variant && (
                                            <p className="mt-0.5 text-xs text-[#85858b]">{product.variant}</p>
                                        )}

                                        {product.description && (
                                            <p className="mt-2.5 text-sm leading-relaxed text-[#a1a1a6]">
                                                {product.description}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="p-5 pt-5">
                                    {!user ? (
                                        <Link
                                            href="/login"
                                            prefetch
                                            cacheFor="30s"
                                            className="flex h-10 w-full items-center justify-center rounded-lg border border-[#ededed]/[0.1] bg-[#232325] px-4 text-sm font-medium text-[#ededed] transition-colors duration-150 hover:border-[#ededed]/[0.2] hover:bg-[#2c2c2f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                                        >
                                            Sign in to add to cart
                                        </Link>
                                    ) : isMember ? (
                                        <div>
                                            {errorForThis && (
                                                <p role="alert" className="mb-2 text-xs text-[#e5484d]">
                                                    {errorForThis}
                                                </p>
                                            )}
                                            <button
                                                type="button"
                                                disabled={outOfStock || mutatingProductId !== null}
                                                onClick={() => handleAddToCart(product.id)}
                                                className={`flex h-10 w-full cursor-pointer items-center justify-center rounded-lg px-4 text-sm font-medium transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316] disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none ${
                                                    isRecentlyAdded
                                                        ? 'bg-[#4cc38a] text-[#0f0f10]'
                                                        : 'bg-[#ededed] text-[#0f0f10] hover:bg-white'
                                                }`}
                                            >
                                                {outOfStock
                                                    ? 'Out of stock'
                                                    : isAddingThis
                                                      ? 'Adding...'
                                                      : isRecentlyAdded
                                                        ? 'Added ✓'
                                                        : 'Add to cart'}
                                            </button>
                                        </div>
                                    ) : (
                                        <Link
                                            href="/personnel/inventory"
                                            prefetch
                                            cacheFor="30s"
                                            className="flex h-10 w-full items-center justify-center rounded-lg border border-[#ededed]/[0.1] bg-[#232325] px-4 text-sm font-medium text-[#ededed] transition-colors duration-150 hover:border-[#ededed]/[0.2] hover:bg-[#2c2c2f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                                        >
                                            Manage in inventory
                                        </Link>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </section>
            )}
        </div>
    );

    if (user) {
        return (
            <DashboardLayout
                title="Products"
                homeHref={isPersonnel ? '/personnel/dashboard' : '/dashboard'}
                navItems={isPersonnel ? personnelNavItems : memberNavItems}
                activeSection={isPersonnel ? 'inventory' : 'store'}
            >
                {storeBody}
            </DashboardLayout>
        );
    }

    return (
        <div className="min-h-screen bg-[#141415] font-sans text-[#ededed] selection:bg-[#f97316] selection:text-[#0f0f10]">
            <Head title={`${brandName} Products`} />
            <header className="sticky top-0 z-20 border-b border-[#ededed]/[0.08] bg-[#141415]/95 backdrop-blur-sm">
                <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-6 lg:px-8">
                    <Link
                        href="/"
                        prefetch
                        cacheFor="30s"
                        className="flex items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                    >
                        <span
                            aria-hidden="true"
                            className="flex size-7 items-center justify-center rounded-md bg-[#f97316] text-[#0f0f10]"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="size-4"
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
                        <span className="text-base font-semibold tracking-[-0.01em] text-[#ededed]">{brandName}</span>
                    </Link>

                    <div className="flex items-center gap-3">
                        <Link
                            href="/login"
                            prefetch
                            cacheFor="30s"
                            className="inline-flex h-9 items-center px-3 text-sm font-medium text-[#a1a1a6] transition-colors duration-150 hover:text-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                        >
                            Sign in
                        </Link>
                        <Link
                            href="/register"
                            prefetch
                            cacheFor="30s"
                            className="inline-flex h-9 items-center rounded-lg bg-[#f97316] px-4 text-sm font-medium text-[#0f0f10] transition-colors duration-150 hover:bg-[#fb923c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
                        >
                            Join today
                        </Link>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-[1440px] px-6 py-6 lg:px-8 lg:py-8">
                {status && (
                    <div
                        role="status"
                        className="mb-6 rounded-lg border border-[#4cc38a]/25 bg-[#4cc38a]/10 px-4 py-3 text-sm text-[#4cc38a]"
                    >
                        {status}
                    </div>
                )}
                {storeBody}
            </main>
        </div>
    );
}

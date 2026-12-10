import { Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import CartOrderTabs from '@/components/CartOrderTabs';
import DashboardLayout from '@/layouts/DashboardLayout';
import { formatPhp } from '@/lib/currency';
import { memberNavItems } from '@/pages/Dashboard/Member';
import type { CartLineItem } from '@/types/auth';

interface StoreCartProps {
    items: CartLineItem[];
    total_cents: number;
}

export default function StoreCart({ items }: StoreCartProps) {
    const [selectedIds, setSelectedIds] = useState<number[]>(() => items.map((item) => item.product_id));
    const [isMutatingCart, setIsMutatingCart] = useState(false);
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);
    const [checkoutError, setCheckoutError] = useState<string | null>(null);
    const selectAllRef = useRef<HTMLInputElement>(null);
    const knownIdsRef = useRef<Set<number>>(new Set(items.map((item) => item.product_id)));

    // Keep selection synced across item additions/removals while preserving manual toggles across quantity changes.
    useEffect(() => {
        const currentIds = new Set(items.map((item) => item.product_id));
        const newlyAdded = items.map((item) => item.product_id).filter((id) => !knownIdsRef.current.has(id));

        knownIdsRef.current = currentIds;

        setSelectedIds((prev) => {
            const kept = prev.filter((id) => currentIds.has(id));
            return [...kept, ...newlyAdded];
        });
    }, [items]);

    const selectedSet = new Set(selectedIds);
    const selectedItems = items.filter((item) => selectedSet.has(item.product_id));
    const selectedUnitCount = selectedItems.reduce((sum, item) => sum + item.quantity, 0);
    const selectedTotalCents = selectedItems.reduce((sum, item) => sum + item.line_total_cents, 0);

    const allSelected = items.length > 0 && selectedIds.length === items.length;
    const someSelected = selectedIds.length > 0 && selectedIds.length < items.length;

    useEffect(() => {
        if (selectAllRef.current) {
            selectAllRef.current.indeterminate = someSelected;
        }
    }, [someSelected]);

    function toggleAll() {
        setCheckoutError(null);
        if (allSelected) {
            setSelectedIds([]);
        } else {
            setSelectedIds(items.map((item) => item.product_id));
        }
    }

    function toggleItem(productId: number) {
        setCheckoutError(null);
        setSelectedIds((prev) =>
            prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
        );
    }

    function handleUpdateQuantity(productId: number, nextQuantity: number) {
        if (isMutatingCart || isPlacingOrder) return;
        setCheckoutError(null);
        setIsMutatingCart(true);

        router.patch(
            `/cart/items/${productId}`,
            { quantity: nextQuantity },
            {
                preserveScroll: true,
                onSuccess: () => router.flushAll(),
                onError: (errors) => {
                    const message = typeof errors.quantity === 'string' ? errors.quantity : 'Unable to update cart.';
                    setCheckoutError(message);
                    toast.error(message);
                },
                onFinish: () => setIsMutatingCart(false),
            },
        );
    }

    function handleRemoveItem(productId: number) {
        if (isMutatingCart || isPlacingOrder) return;
        setCheckoutError(null);
        setIsMutatingCart(true);

        router.delete(`/cart/items/${productId}`, {
            preserveScroll: true,
            onSuccess: () => router.flushAll(),
            onError: () => {
                toast.error('Unable to remove item from cart.');
            },
            onFinish: () => setIsMutatingCart(false),
        });
    }

    function handlePlaceOrder() {
        if (selectedIds.length === 0 || isMutatingCart || isPlacingOrder) return;
        setCheckoutError(null);
        setIsPlacingOrder(true);

        router.post(
            '/orders',
            { selected_product_ids: selectedIds },
            {
                onSuccess: () => router.flushAll(),
                onError: (errors) => {
                    const message =
                        typeof errors.selected_product_ids === 'string'
                            ? errors.selected_product_ids
                            : typeof errors.cart === 'string'
                              ? errors.cart
                              : 'Unable to place pickup order.';
                    setCheckoutError(message);
                    toast.error(message);
                },
                onFinish: () => setIsPlacingOrder(false),
            },
        );
    }

    return (
        <DashboardLayout title="Cart" homeHref="/dashboard" navItems={memberNavItems} activeSection="cart">
            <CartOrderTabs active="cart" />

            <div className="flex flex-col gap-4 border-b border-[#ededed]/[0.08] pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h2 className="text-xl font-medium tracking-[-0.01em] text-[#ededed]">Pickup cart</h2>
                    <p className="mt-1 text-sm text-[#a1a1a6]">
                        Select the items you want to reserve for front-desk payment and pickup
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
                        className="rounded-xl border border-[#ededed]/[0.08] bg-[#19191b] lg:col-span-8"
                    >
                        {/* Select-all header row */}
                        <div className="flex items-center justify-between gap-3 border-b border-[#ededed]/[0.08] px-5 py-3.5">
                            <label
                                htmlFor="cart-select-all"
                                className="inline-flex cursor-pointer items-center gap-3 text-sm font-medium text-[#ededed] select-none"
                            >
                                <input
                                    ref={selectAllRef}
                                    id="cart-select-all"
                                    type="checkbox"
                                    checked={allSelected}
                                    onChange={toggleAll}
                                    className="size-4 cursor-pointer rounded border-[#ededed]/20 bg-[#141415] accent-[#f97316] [color-scheme:dark] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                                />
                                <span>
                                    Select all{' '}
                                    <span className="font-mono text-xs tabular-nums text-[#85858b]">
                                        ({items.length})
                                    </span>
                                </span>
                            </label>
                            <span className="font-mono text-xs tabular-nums text-[#85858b]">
                                {selectedIds.length} of {items.length} selected
                            </span>
                        </div>

                        <div className="divide-y divide-[#ededed]/[0.08]">
                            {items.map((item) => {
                                const isChecked = selectedSet.has(item.product_id);
                                const checkboxId = `cart-item-${item.product_id}`;

                                return (
                                    <article
                                        key={item.product_id}
                                        className={`flex flex-col justify-between gap-4 p-5 transition-colors duration-150 sm:flex-row sm:items-center ${
                                            isChecked ? '' : 'opacity-65'
                                        }`}
                                    >
                                        <div className="flex min-w-0 items-start gap-3.5">
                                            <input
                                                id={checkboxId}
                                                type="checkbox"
                                                checked={isChecked}
                                                onChange={() => toggleItem(item.product_id)}
                                                aria-label={`Select ${item.name} for checkout`}
                                                className="mt-1 size-4 shrink-0 cursor-pointer rounded border-[#ededed]/20 bg-[#141415] accent-[#f97316] [color-scheme:dark] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                                            />
                                            <label htmlFor={checkboxId} className="min-w-0 cursor-pointer">
                                                <p className="text-xs text-[#85858b]">
                                                    {item.category === 'supplement' ? 'Supplement' : 'Merch'}
                                                </p>
                                                <h3 className="mt-0.5 text-base font-medium text-[#ededed]">
                                                    {item.name}
                                                </h3>
                                                {item.variant && (
                                                    <p className="text-xs text-[#85858b]">{item.variant}</p>
                                                )}
                                                <p className="mt-1 font-mono text-xs tabular-nums text-[#a1a1a6]">
                                                    {formatPhp(item.unit_price_cents)} each · {item.stock} available
                                                </p>
                                            </label>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-3 pl-7 sm:pl-0">
                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    disabled={isMutatingCart || isPlacingOrder}
                                                    onClick={() =>
                                                        handleUpdateQuantity(item.product_id, item.quantity - 1)
                                                    }
                                                    aria-label={`Decrease quantity for ${item.name}`}
                                                    className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-[#ededed]/[0.08] bg-[#141415] font-mono text-sm text-[#ededed] transition-colors duration-150 hover:border-[#ededed]/[0.2] hover:bg-[#232325] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316] disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    −
                                                </button>

                                                <span className="min-w-8 text-center font-mono text-sm font-medium tabular-nums text-[#ededed]">
                                                    {item.quantity}
                                                </span>

                                                <button
                                                    type="button"
                                                    disabled={
                                                        isMutatingCart || isPlacingOrder || item.quantity >= item.stock
                                                    }
                                                    onClick={() =>
                                                        handleUpdateQuantity(item.product_id, item.quantity + 1)
                                                    }
                                                    aria-label={`Increase quantity for ${item.name}`}
                                                    className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-[#ededed]/[0.08] bg-[#141415] font-mono text-sm text-[#ededed] transition-colors duration-150 hover:border-[#ededed]/[0.2] hover:bg-[#232325] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316] disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    +
                                                </button>
                                            </div>

                                            <p className="min-w-24 text-right font-mono text-base font-medium tabular-nums text-[#ededed]">
                                                {formatPhp(item.line_total_cents)}
                                            </p>

                                            <button
                                                type="button"
                                                disabled={isMutatingCart || isPlacingOrder}
                                                onClick={() => handleRemoveItem(item.product_id)}
                                                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-[#ededed]/[0.08] bg-transparent px-3 text-xs font-medium text-[#85858b] transition-colors duration-150 hover:border-[#e5484d]/40 hover:text-[#e5484d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316] disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </section>

                    <aside className="h-fit rounded-xl border border-[#ededed]/[0.08] bg-[#19191b] p-6 lg:col-span-4">
                        <h3 className="text-sm font-medium text-[#ededed]">Order summary</h3>

                        <dl className="mt-4 space-y-2.5 border-b border-[#ededed]/[0.08] pb-4 text-sm">
                            <div className="flex items-center justify-between">
                                <dt className="text-[#a1a1a6]">Selected items ({selectedUnitCount})</dt>
                                <dd className="font-mono text-sm tabular-nums text-[#ededed]">
                                    {selectedIds.length} {selectedIds.length === 1 ? 'product' : 'products'}
                                </dd>
                            </div>
                            <div className="flex items-baseline justify-between pt-1">
                                <dt className="text-[#a1a1a6]">Total due at desk</dt>
                                <dd className="font-mono text-2xl font-medium tracking-[-0.02em] tabular-nums text-[#ededed]">
                                    {formatPhp(selectedTotalCents)}
                                </dd>
                            </div>
                        </dl>

                        <p className="mt-4 text-xs leading-relaxed text-[#85858b]">
                            Only checked items are included in this order. Unchecked items remain safely in your cart
                            for later.
                        </p>

                        <div className="mt-6">
                            {checkoutError && (
                                <p role="alert" className="mb-3 text-sm text-[#e5484d]">
                                    {checkoutError}
                                </p>
                            )}
                            <button
                                type="button"
                                disabled={selectedIds.length === 0 || isMutatingCart || isPlacingOrder}
                                onClick={handlePlaceOrder}
                                className="flex h-10 w-full cursor-pointer items-center justify-center rounded-lg bg-[#f97316] px-5 text-sm font-medium text-[#0f0f10] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#fb923c] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed] disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none"
                            >
                                {isPlacingOrder
                                    ? 'Placing order...'
                                    : selectedIds.length === 0
                                      ? 'Select items to order'
                                      : 'Place pickup order'}
                            </button>
                        </div>
                    </aside>
                </div>
            )}
        </DashboardLayout>
    );
}

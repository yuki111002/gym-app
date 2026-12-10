import { Form, router } from '@inertiajs/react';

import DashboardLayout from '@/layouts/DashboardLayout';
import { formatPhp } from '@/lib/currency';
import { personnelNavItems } from '@/pages/Dashboard/Personnel';
import type { AppliedStoreFilters, CategoryCounts, ProductItem } from '@/types/auth';

interface PersonnelInventoryProps {
    products: ProductItem[];
    counts: CategoryCounts;
    filters: AppliedStoreFilters;
}

const categoryTabs: { id: keyof CategoryCounts; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'merch', label: 'Merch' },
    { id: 'supplement', label: 'Supplements' },
];

export default function PersonnelInventory({ products, counts, filters }: PersonnelInventoryProps) {
    function selectCategory(category: keyof CategoryCounts) {
        const params: Record<string, string> = {};
        if (category !== 'all') {
            params.category = category;
        }
        router.get('/personnel/inventory', params, { preserveState: true, replace: true });
    }

    return (
        <DashboardLayout
            title="Inventory Management"
            portalLabel="Personnel Console"
            homeHref="/personnel/dashboard"
            navItems={personnelNavItems}
            activeSection="inventory"
        >
            <section className="rounded-2xl border border-gym-border bg-gym-surface p-5 shadow-lg shadow-black/25">
                <div role="tablist" aria-label="Filter inventory by category" className="flex flex-wrap gap-2">
                    {categoryTabs.map((tab) => {
                        const active = filters.category === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => selectCategory(tab.id)}
                                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary ${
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

                {products.length === 0 ? (
                    <div className="mt-6 rounded-xl border border-dashed border-gym-border bg-gym-canvas/40 p-10 text-center">
                        <p className="font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                            No Products in Inventory
                        </p>
                    </div>
                ) : (
                    <div className="mt-5 flex flex-col gap-3">
                        {products.map((product) => (
                            <article
                                key={product.id}
                                className="flex flex-col justify-between gap-4 rounded-xl border border-gym-border bg-gym-card/60 p-4 lg:flex-row lg:items-center"
                            >
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-full bg-gym-canvas px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-gym-primary uppercase">
                                            {product.category}
                                        </span>
                                        <span
                                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                                                product.is_active
                                                    ? 'border-gym-accent/40 bg-gym-accent/15 text-gym-accent'
                                                    : 'border-gym-danger/40 bg-gym-danger/15 text-gym-danger'
                                            }`}
                                        >
                                            {product.is_active ? 'Active' : 'Hidden'}
                                        </span>
                                    </div>
                                    <h3 className="mt-1.5 font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                                        {product.name}
                                    </h3>
                                    <p className="text-xs text-gym-subtle">
                                        {formatPhp(product.price_cents)}
                                        {product.variant && ` · ${product.variant}`}
                                    </p>
                                </div>

                                <Form
                                    action={`/personnel/inventory/${product.id}`}
                                    method="patch"
                                    className="flex flex-wrap items-center gap-3"
                                >
                                    {({ errors, processing }) => (
                                        <>
                                            <div className="flex items-center gap-2">
                                                <label
                                                    htmlFor={`stock-${product.id}`}
                                                    className="text-xs font-semibold tracking-wider text-gym-subtle uppercase"
                                                >
                                                    Stock
                                                </label>
                                                <input
                                                    id={`stock-${product.id}`}
                                                    name="stock"
                                                    type="number"
                                                    min={0}
                                                    defaultValue={product.stock}
                                                    required
                                                    className="min-h-10 w-24 rounded-lg border border-gym-border bg-gym-canvas px-3 py-1.5 text-sm font-semibold tabular-nums text-gym-ink focus:border-gym-primary focus:outline-none focus:ring-2 focus:ring-gym-primary/40"
                                                />
                                            </div>

                                            <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm text-gym-ink select-none">
                                                <input
                                                    type="checkbox"
                                                    name="is_active"
                                                    value="true"
                                                    defaultChecked={product.is_active}
                                                    className="size-4 cursor-pointer rounded border-gym-border bg-gym-canvas text-gym-primary focus:ring-2 focus:ring-gym-primary"
                                                />
                                                <span>Active</span>
                                            </label>

                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="min-h-10 cursor-pointer rounded-lg bg-gym-primary px-4 py-1.5 text-xs font-bold tracking-wide text-gym-on-primary uppercase hover:bg-gym-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary disabled:opacity-60"
                                            >
                                                {processing ? 'Saving...' : 'Save'}
                                            </button>

                                            {errors.stock && (
                                                <p role="alert" className="w-full text-xs text-gym-danger">
                                                    {errors.stock}
                                                </p>
                                            )}
                                        </>
                                    )}
                                </Form>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </DashboardLayout>
    );
}

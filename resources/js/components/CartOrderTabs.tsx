import { Link, usePage } from '@inertiajs/react';

import type { SharedProps } from '@/types/auth';

interface CartOrderTabsProps {
    active: 'cart' | 'orders';
}

export default function CartOrderTabs({ active }: CartOrderTabsProps) {
    const { cart_count } = usePage<SharedProps>().props;
    const cartCount = typeof cart_count === 'number' ? cart_count : 0;

    const tabs = [
        { id: 'cart' as const, label: 'Cart', href: '/cart', count: cartCount },
        { id: 'orders' as const, label: 'Order History', href: '/orders', count: null },
    ];

    return (
        <nav
            aria-label="Cart and order history"
            className="mb-5 flex w-fit max-w-full items-center gap-1.5 overflow-x-auto rounded-2xl border border-white/10 bg-zinc-900/90 p-1.5"
        >
            {tabs.map((tab) => {
                const isCurrent = active === tab.id;
                return (
                    <Link
                        key={tab.id}
                        href={tab.href}
                        prefetch
                        cacheFor="30s"
                        aria-current={isCurrent ? 'page' : undefined}
                        className={`relative inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange motion-reduce:transition-none ${
                            isCurrent
                                ? 'bg-white/[0.08] text-white after:absolute after:inset-x-3 after:bottom-0 after:border-b-2 after:border-obsidian-orange'
                                : 'text-obsidian-muted hover:bg-white/[0.04] hover:text-white'
                        }`}
                    >
                        <span>{tab.label}</span>
                        {tab.count !== null && tab.count > 0 && (
                            <span
                                aria-hidden="true"
                                className="rounded-full bg-obsidian-orange px-2 py-0.5 text-xs font-bold tabular-nums text-obsidian"
                            >
                                {tab.count}
                            </span>
                        )}
                    </Link>
                );
            })}
        </nav>
    );
}

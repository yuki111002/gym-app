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
        { id: 'orders' as const, label: 'Order history', href: '/orders', count: null },
    ];

    return (
        <nav
            aria-label="Cart and order history"
            className="mb-6 inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-lg border border-[#ededed]/[0.08] bg-[#19191b] p-1"
        >
            {tabs.map((tab) => {
                const isCurrent = active === tab.id;
                const shouldPrefetch = tab.href !== '/cart';
                return (
                    <Link
                        key={tab.id}
                        href={tab.href}
                        prefetch={shouldPrefetch}
                        cacheFor={shouldPrefetch ? '30s' : undefined}
                        aria-current={isCurrent ? 'page' : undefined}
                        className={`relative inline-flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-md px-3.5 text-sm whitespace-nowrap transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316] motion-reduce:transition-none ${
                            isCurrent
                                ? 'bg-[#232325] font-medium text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] after:absolute after:inset-x-3 after:bottom-0 after:border-b-2 after:border-[#f97316]'
                                : 'font-normal text-[#a1a1a6] hover:text-[#ededed]'
                        }`}
                    >
                        <span>{tab.label}</span>
                        {tab.count !== null && tab.count > 0 && (
                            <span
                                aria-hidden="true"
                                className="font-mono text-xs font-medium tabular-nums text-[#f97316]"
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

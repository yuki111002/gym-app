import { Form, Head, Link, usePage } from '@inertiajs/react';
import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react';

import type { DashboardNavItem, SharedProps } from '@/types/auth';

interface DashboardLayoutProps {
    title: string;
    portalLabel?: string;
    homeHref: string;
    navItems: DashboardNavItem[];
    activeSection: string;
    onSelectSection?: (id: string) => void;
    children: ReactNode;
}

function getUserInitials(fullName: string): string {
    const parts = fullName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'GB';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function DashboardLayout({
    title,
    portalLabel = 'GymBro',
    homeHref,
    navItems,
    activeSection,
    onSelectSection,
    children,
}: DashboardLayoutProps) {
    const page = usePage<SharedProps>();
    const { auth, name, status, cart_count } = page.props;
    const user = auth.user;
    const isMember = user?.role === 'member';
    const cartCount = typeof cart_count === 'number' ? cart_count : 0;
    const isCartPage = page.url.startsWith('/cart');
    const brandName = name && name !== 'Laravel' ? name : 'GymBro';

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const drawerRef = useRef<HTMLDialogElement>(null);
    const sheetRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const drawer = drawerRef.current;
        if (!drawer) return;

        if (mobileMenuOpen && !drawer.open) {
            drawer.showModal();
        } else if (!mobileMenuOpen && drawer.open) {
            drawer.close();
        }
    }, [mobileMenuOpen]);

    function handleSelect(id: string) {
        onSelectSection?.(id);
        setMobileMenuOpen(false);
    }

    function handleDrawerClick(event: MouseEvent<HTMLDialogElement>) {
        if (sheetRef.current && !sheetRef.current.contains(event.target as Node)) {
            setMobileMenuOpen(false);
        }
    }

    function renderSidebar(isMobileDrawer: boolean) {
        return (
            <div className="flex h-full flex-col justify-between bg-[#0f0f10] text-[#ededed]">
                <div>
                    <div className="flex h-14 items-center justify-between border-b border-[#ededed]/[0.08] px-4">
                        <Link
                            href={homeHref}
                            prefetch
                            cacheFor="30s"
                            onClick={isMobileDrawer ? () => setMobileMenuOpen(false) : undefined}
                            className="flex min-w-0 items-center gap-2 rounded-lg px-1 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                        >
                            <span
                                aria-hidden="true"
                                className="flex size-7 shrink-0 items-center justify-center rounded-md bg-[#f97316] text-[#0f0f10]"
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
                            <span className="truncate text-base font-semibold tracking-[-0.01em] text-[#ededed]">
                                {brandName}
                            </span>
                        </Link>

                        {isMobileDrawer && (
                            <button
                                type="button"
                                autoFocus
                                onClick={() => setMobileMenuOpen(false)}
                                className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg border border-[#ededed]/[0.08] bg-[#19191b] text-[#a1a1a6] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#ededed]/[0.16] hover:text-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316] lg:hidden"
                                aria-label="Close navigation menu"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="size-4"
                                    aria-hidden="true"
                                >
                                    <path d="M18 6 6 18" />
                                    <path d="m6 6 12 12" />
                                </svg>
                            </button>
                        )}
                    </div>

                    <div className="px-3 pt-5 pb-2">
                        <p className="px-2 pb-2 text-xs font-normal text-[#85858b]">
                            {isMember ? 'Member floor' : portalLabel}
                        </p>
                        <nav aria-label={`${portalLabel} navigation`} className="flex flex-col gap-1">
                            {navItems.map((item) => {
                                const active = item.id === activeSection;
                                const classes = `group relative flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 text-left text-sm transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316] lg:min-h-9 motion-reduce:transition-none ${
                                    active
                                        ? 'bg-[#232325] font-medium text-[#ededed] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                                        : 'font-normal text-[#a1a1a6] hover:bg-[#19191b] hover:text-[#ededed]'
                                }`;

                                const inner = (
                                    <>
                                        {active && (
                                            <span
                                                aria-hidden="true"
                                                className="absolute inset-y-2 left-0 w-0.5 rounded-r bg-[#f97316]"
                                            />
                                        )}
                                        <span className="flex min-w-0 items-center gap-2.5">
                                            <span
                                                className={`flex w-4 shrink-0 items-center justify-center transition-colors duration-150 ${
                                                    active
                                                        ? 'text-[#ededed]'
                                                        : 'text-[#85858b] group-hover:text-[#a1a1a6]'
                                                }`}
                                            >
                                                {item.icon}
                                            </span>
                                            <span className="truncate">{item.label}</span>
                                        </span>
                                        {item.id === 'cart' && isMember && cartCount > 0 ? (
                                            <span
                                                aria-hidden="true"
                                                className="shrink-0 rounded bg-[#f97316] px-1.5 py-0.5 font-mono text-xs font-medium tabular-nums text-[#0f0f10]"
                                            >
                                                {cartCount}
                                            </span>
                                        ) : (
                                            item.badge && (
                                                <span className="shrink-0 font-mono text-xs text-[#85858b]">
                                                    {item.badge}
                                                </span>
                                            )
                                        )}
                                    </>
                                );

                                if (item.href) {
                                    const shouldPrefetch = item.href !== '/cart';
                                    return (
                                        <Link
                                            key={item.id}
                                            href={item.href}
                                            prefetch={shouldPrefetch}
                                            cacheFor={shouldPrefetch ? '30s' : undefined}
                                            onClick={() => setMobileMenuOpen(false)}
                                            aria-current={active ? 'page' : undefined}
                                            className={classes}
                                        >
                                            {inner}
                                        </Link>
                                    );
                                }

                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => handleSelect(item.id)}
                                        aria-current={active ? 'page' : undefined}
                                        className={classes}
                                    >
                                        {inner}
                                    </button>
                                );
                            })}
                        </nav>
                    </div>
                </div>

                <div className="border-t border-[#ededed]/[0.08] p-4">
                    <Form action="/logout" method="post">
                        {({ processing }) => (
                            <button
                                type="submit"
                                disabled={processing}
                                className="flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#ededed]/[0.08] bg-[#19191b] px-3 text-sm font-medium text-[#a1a1a6] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#ededed]/[0.16] hover:bg-[#232325] hover:text-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="size-4 shrink-0"
                                    aria-hidden="true"
                                >
                                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                    <polyline points="16 17 21 12 16 7" />
                                    <line x1="21" x2="9" y1="12" y2="12" />
                                </svg>
                                <span>{processing ? 'Signing out' : 'Sign out'}</span>
                            </button>
                        )}
                    </Form>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#141415] font-sans text-[#ededed] selection:bg-[#f97316] selection:text-[#0f0f10]">
            <Head title={title} />

            {/* Desktop fixed sidebar */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-[#ededed]/[0.08] lg:flex lg:flex-col">
                {renderSidebar(false)}
            </aside>

            {/* Mobile top-layer navigation drawer */}
            <dialog
                ref={drawerRef}
                id="mobile-dashboard-nav"
                aria-label={`${portalLabel} navigation drawer`}
                onClose={() => setMobileMenuOpen(false)}
                onClick={handleDrawerClick}
                className="obsidian-drawer lg:hidden"
            >
                <div
                    ref={sheetRef}
                    className="obsidian-drawer-sheet flex flex-col overflow-y-auto border-r border-[#ededed]/[0.08] bg-[#0f0f10]"
                >
                    {renderSidebar(true)}
                </div>
            </dialog>

            <div className="flex min-h-screen flex-col lg:pl-64">
                <header className="sticky top-0 z-20 border-b border-[#ededed]/[0.08] bg-[#141415]/95 backdrop-blur-sm">
                    <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center justify-between gap-4 px-6 lg:px-8">
                        <div className="flex min-w-0 items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setMobileMenuOpen(true)}
                                aria-expanded={mobileMenuOpen}
                                aria-controls="mobile-dashboard-nav"
                                aria-label="Open navigation menu"
                                className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#ededed]/[0.08] bg-[#19191b] text-[#ededed] transition-colors duration-150 hover:border-[#ededed]/[0.16] hover:bg-[#232325] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316] lg:hidden"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="size-4"
                                    aria-hidden="true"
                                >
                                    <line x1="4" x2="20" y1="6" y2="6" />
                                    <line x1="4" x2="20" y1="12" y2="12" />
                                    <line x1="4" x2="20" y1="18" y2="18" />
                                </svg>
                            </button>
                            <h1 className="truncate text-lg font-medium tracking-[-0.01em] text-[#ededed] sm:text-xl">
                                {title}
                            </h1>
                        </div>

                        {user && (
                            <div className="flex shrink-0 items-center gap-3">
                                {isMember && (
                                    <>
                                        <span role="status" aria-atomic="true" className="sr-only">
                                            {cartCount} {cartCount === 1 ? 'item' : 'items'} in cart
                                        </span>
                                        <Link
                                            href="/cart"
                                            aria-current={isCartPage ? 'page' : undefined}
                                            aria-label={`Cart (${cartCount} ${cartCount === 1 ? 'item' : 'items'})`}
                                            className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316] motion-reduce:transition-none ${
                                                isCartPage
                                                    ? 'border-[#ededed]/[0.16] bg-[#232325] text-[#ededed]'
                                                    : 'border-[#ededed]/[0.08] bg-[#19191b] text-[#a1a1a6] hover:border-[#ededed]/[0.16] hover:bg-[#232325] hover:text-[#ededed]'
                                            }`}
                                        >
                                            <svg
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.5"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                className="size-4 shrink-0"
                                                aria-hidden="true"
                                            >
                                                <circle cx="8" cy="21" r="1" />
                                                <circle cx="19" cy="21" r="1" />
                                                <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                                            </svg>
                                            <span className="hidden sm:inline">Cart</span>
                                            <span
                                                aria-hidden="true"
                                                className={`font-mono text-xs tabular-nums ${
                                                    cartCount > 0 ? 'font-medium text-[#f97316]' : 'text-[#85858b]'
                                                }`}
                                            >
                                                {cartCount}
                                            </span>
                                        </Link>
                                    </>
                                )}
                                <div className="flex shrink-0 items-center gap-2 border-l border-[#ededed]/[0.08] pl-3">
                                    <span
                                        aria-hidden="true"
                                        className="flex size-7 items-center justify-center rounded-md border border-[#ededed]/[0.08] bg-[#232325] font-mono text-xs font-medium text-[#ededed]"
                                    >
                                        {getUserInitials(user.name)}
                                    </span>
                                    <span className="hidden max-w-40 truncate text-sm font-normal text-[#ededed] sm:inline">
                                        {user.name}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                </header>

                <main className="mx-auto w-full max-w-[1440px] flex-1 px-6 py-6 lg:px-8 lg:py-8">
                    {status && (
                        <div
                            role="status"
                            className="mb-6 flex items-center gap-2.5 rounded-lg border border-[#4cc38a]/25 bg-[#4cc38a]/10 px-4 py-3 text-sm font-normal text-[#4cc38a]"
                        >
                            <span className="size-1.5 shrink-0 rounded-full bg-[#4cc38a]" aria-hidden="true" />
                            <span>{status}</span>
                        </div>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}

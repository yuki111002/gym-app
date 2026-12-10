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
            <div className="flex h-full flex-col justify-between bg-zinc-950 text-obsidian-ink">
                <div>
                    <div className="flex items-center justify-between border-b border-white/10 px-5 py-4.5">
                        <Link
                            href={homeHref}
                            prefetch
                            cacheFor="30s"
                            onClick={isMobileDrawer ? () => setMobileMenuOpen(false) : undefined}
                            className="group flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                        >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-obsidian-orange text-obsidian shadow-md shadow-obsidian-orange/25 transition-colors duration-200 group-hover:bg-obsidian-orange-light motion-reduce:transition-none">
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
                            <span className="truncate font-display text-2xl font-bold leading-none tracking-wider text-obsidian-ink uppercase">
                                {brandName}
                            </span>
                        </Link>

                        {isMobileDrawer && (
                            <button
                                type="button"
                                autoFocus
                                onClick={() => setMobileMenuOpen(false)}
                                className="inline-flex size-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-300 transition-colors duration-150 hover:border-white/20 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange lg:hidden"
                                aria-label="Close navigation menu"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="size-5"
                                    aria-hidden="true"
                                >
                                    <path d="M18 6 6 18" />
                                    <path d="m6 6 12 12" />
                                </svg>
                            </button>
                        )}
                    </div>

                    <nav aria-label={`${portalLabel} navigation`} className="flex flex-col gap-1.5 px-3 py-5">
                        {navItems.map((item) => {
                            const active = item.id === activeSection;
                            const classes = `group relative flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange motion-reduce:transition-none ${
                                active
                                    ? 'bg-white/[0.07] font-semibold text-white ring-1 ring-obsidian-orange/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                                    : 'text-obsidian-muted hover:bg-white/[0.04] hover:text-white'
                            }`;

                            const inner = (
                                <>
                                    {active && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-obsidian-orange shadow-[0_0_10px_rgba(249,115,22,0.75)]"
                                        />
                                    )}
                                    <span className="flex min-w-0 items-center gap-3">
                                        <span
                                            className={`shrink-0 transition-colors duration-150 ${
                                                active
                                                    ? 'text-obsidian-orange-light'
                                                    : 'text-zinc-400 group-hover:text-obsidian-orange-light'
                                            }`}
                                        >
                                            {item.icon}
                                        </span>
                                        <span className="truncate">{item.label}</span>
                                    </span>
                                    {item.id === 'cart' && isMember && cartCount > 0 ? (
                                        <span
                                            aria-hidden="true"
                                            className="shrink-0 rounded-full bg-obsidian-orange px-2 py-0.5 text-[11px] font-bold tabular-nums text-obsidian"
                                        >
                                            {cartCount}
                                        </span>
                                    ) : (
                                        item.badge && (
                                            <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[11px] font-semibold tracking-wide text-zinc-300 uppercase">
                                                {item.badge}
                                            </span>
                                        )
                                    )}
                                </>
                            );

                            if (item.href) {
                                return (
                                    <Link
                                        key={item.id}
                                        href={item.href}
                                        prefetch
                                        cacheFor="30s"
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

                <div className="border-t border-white/10 p-4">
                    <Form action="/logout" method="post">
                        {({ processing }) => (
                            <button
                                type="submit"
                                disabled={processing}
                                className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-zinc-200 transition-colors duration-150 hover:border-obsidian-orange/50 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="size-4"
                                    aria-hidden="true"
                                >
                                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                    <polyline points="16 17 21 12 16 7" />
                                    <line x1="21" x2="9" y1="12" y2="12" />
                                </svg>
                                <span>{processing ? 'Signing out...' : 'Sign out'}</span>
                            </button>
                        )}
                    </Form>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-obsidian font-sans text-obsidian-ink selection:bg-obsidian-orange selection:text-obsidian">
            <Head title={title} />

            {/* Desktop fixed sidebar */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/10 lg:flex lg:flex-col">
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
                    className="obsidian-drawer-sheet flex flex-col overflow-y-auto border-r border-white/10 shadow-2xl shadow-black/80"
                >
                    {renderSidebar(true)}
                </div>
            </dialog>

            <div className="flex min-h-screen flex-col lg:pl-64">
                <header className="sticky top-0 z-20 border-b border-white/10 bg-obsidian/90 backdrop-blur-md">
                    <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-4 px-6 py-3.5 lg:px-10">
                        <div className="flex min-w-0 items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setMobileMenuOpen(true)}
                                aria-expanded={mobileMenuOpen}
                                aria-controls="mobile-dashboard-nav"
                                aria-label="Open navigation menu"
                                className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-obsidian-ink transition-colors duration-150 hover:border-obsidian-orange/50 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange lg:hidden"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="size-5"
                                    aria-hidden="true"
                                >
                                    <line x1="4" x2="20" y1="6" y2="6" />
                                    <line x1="4" x2="20" y1="12" y2="12" />
                                    <line x1="4" x2="20" y1="18" y2="18" />
                                </svg>
                            </button>
                            <h1 className="truncate font-display text-2xl font-bold tracking-wide text-obsidian-ink uppercase sm:text-3xl">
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
                                            prefetch
                                            cacheFor="30s"
                                            aria-current={isCartPage ? 'page' : undefined}
                                            aria-label={`Cart (${cartCount} ${cartCount === 1 ? 'item' : 'items'})`}
                                            className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange motion-reduce:transition-none ${
                                                isCartPage
                                                    ? 'border-obsidian-orange/50 bg-obsidian-orange/15 text-obsidian-orange-light'
                                                    : 'border-white/10 bg-white/[0.04] text-zinc-200 hover:border-obsidian-orange/50 hover:bg-white/[0.08] hover:text-white'
                                            }`}
                                        >
                                            <svg
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                className="size-4 shrink-0 text-obsidian-orange-light"
                                                aria-hidden="true"
                                            >
                                                <circle cx="8" cy="21" r="1" />
                                                <circle cx="19" cy="21" r="1" />
                                                <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                                            </svg>
                                            <span className="hidden sm:inline">Cart</span>
                                            <span
                                                aria-hidden="true"
                                                className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                                                    cartCount > 0
                                                        ? 'bg-obsidian-orange text-obsidian'
                                                        : 'bg-white/10 text-zinc-300'
                                                }`}
                                            >
                                                {cartCount}
                                            </span>
                                        </Link>
                                    </>
                                )}
                                <div className="flex shrink-0 items-center gap-2.5">
                                    <span
                                        aria-hidden="true"
                                        className="flex size-8 items-center justify-center rounded-full border border-obsidian-orange/35 bg-obsidian-orange/15 text-xs font-bold tracking-wide text-obsidian-orange-light"
                                    >
                                        {getUserInitials(user.name)}
                                    </span>
                                    <span className="max-w-44 truncate text-sm font-medium text-obsidian-ink">
                                        {user.name}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                </header>

                <main className="mx-auto w-full max-w-[1400px] flex-1 px-6 py-6 lg:px-10">
                    {status && (
                        <div
                            role="status"
                            className="mb-6 flex items-center gap-3 rounded-xl border border-gym-accent/40 bg-gym-accent/12 px-4 py-3 text-sm font-medium text-gym-accent"
                        >
                            <span className="size-2 shrink-0 rounded-full bg-gym-accent" aria-hidden="true" />
                            <span>{status}</span>
                        </div>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}

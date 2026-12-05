import { Form, Head, Link, usePage } from '@inertiajs/react';
import { type ReactNode, useEffect, useState } from 'react';

import type { DashboardNavItem, SharedProps } from '@/types/auth';

interface DashboardLayoutProps {
    title: string;
    portalLabel: string;
    homeHref: string;
    navItems: DashboardNavItem[];
    activeSection: string;
    onSelectSection?: (id: string) => void;
    children: ReactNode;
}

export default function DashboardLayout({
    title,
    portalLabel,
    homeHref,
    navItems,
    activeSection,
    onSelectSection,
    children,
}: DashboardLayoutProps) {
    const { auth, name, status } = usePage<SharedProps>().props;
    const user = auth.user;
    const isPersonnel = user?.role === 'personnel';
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        if (!mobileMenuOpen) return;

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setMobileMenuOpen(false);
            }
        }

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [mobileMenuOpen]);

    function handleSelect(id: string) {
        onSelectSection?.(id);
        setMobileMenuOpen(false);
    }

    const sidebarContent = (
        <div className="flex h-full flex-col justify-between bg-gym-surface text-gym-ink">
            <div>
                <div className="flex items-center justify-between border-b border-gym-border px-5 py-5">
                    <Link
                        href={homeHref}
                        className="group flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary"
                    >
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-gym-primary text-gym-on-primary shadow-sm shadow-gym-primary/25 transition-colors duration-200 group-hover:bg-gym-primary-hover motion-reduce:transition-none">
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
                        <div className="min-w-0">
                            <p className="font-display text-2xl font-bold leading-none tracking-wide uppercase">
                                {name || 'GymBro'}
                            </p>
                            <p className="mt-1 text-xs font-medium tracking-wider text-gym-subtle uppercase">
                                {portalLabel}
                            </p>
                        </div>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen(false)}
                        className="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg text-gym-subtle transition-colors duration-150 hover:bg-gym-card hover:text-gym-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary lg:hidden"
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
                </div>

                <nav aria-label={`${portalLabel} navigation`} className="flex flex-col gap-1.5 px-3 py-5">
                    {navItems.map((item) => {
                        const active = item.id === activeSection;
                        const classes = `group relative flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary motion-reduce:transition-none ${
                            active
                                ? 'bg-gym-card text-gym-ink shadow-sm ring-1 ring-gym-primary/40'
                                : 'text-gym-subtle hover:bg-gym-card/60 hover:text-gym-ink'
                        }`;

                        const inner = (
                            <>
                                {active && (
                                    <span
                                        aria-hidden="true"
                                        className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-gym-primary"
                                    />
                                )}
                                <span className="flex min-w-0 items-center gap-3">
                                    <span
                                        className={`shrink-0 transition-colors duration-150 ${
                                            active ? 'text-gym-primary' : 'text-gym-subtle group-hover:text-gym-ink'
                                        }`}
                                    >
                                        {item.icon}
                                    </span>
                                    <span className="truncate">{item.label}</span>
                                </span>
                                {item.badge && (
                                    <span className="shrink-0 rounded-full bg-gym-muted px-2 py-0.5 text-[11px] font-semibold tracking-wide text-gym-subtle uppercase">
                                        {item.badge}
                                    </span>
                                )}
                            </>
                        );

                        if (item.href) {
                            return (
                                <Link
                                    key={item.id}
                                    href={item.href}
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

            <div className="border-t border-gym-border p-4">
                {user && (
                    <div className="mb-3 rounded-lg bg-gym-canvas/60 p-3 ring-1 ring-gym-border">
                        <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-semibold text-gym-ink">{user.name}</p>
                            <span
                                className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase ${
                                    isPersonnel
                                        ? 'bg-gym-accent/20 text-gym-accent ring-1 ring-gym-accent/40'
                                        : 'bg-gym-primary/20 text-gym-primary-hover ring-1 ring-gym-primary/40'
                                }`}
                            >
                                {user.role}
                            </span>
                        </div>
                        <p className="mt-1 truncate text-xs text-gym-subtle">{user.email}</p>
                    </div>
                )}

                <Form action="/logout" method="post">
                    {({ processing }) => (
                        <button
                            type="submit"
                            disabled={processing}
                            className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-gym-border bg-gym-card px-4 py-2 text-sm font-semibold text-gym-ink transition-colors duration-150 hover:border-gym-primary/60 hover:bg-gym-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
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

    return (
        <div className="min-h-screen bg-gym-canvas font-sans text-gym-ink">
            <Head title={title} />

            {/* Desktop fixed sidebar */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-gym-border lg:flex lg:flex-col">
                {sidebarContent}
            </aside>

            {/* Mobile navigation drawer */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
                    <div
                        className="fixed inset-0 bg-black/70 backdrop-blur-xs"
                        onClick={() => setMobileMenuOpen(false)}
                        aria-hidden="true"
                    />
                    <div
                        id="mobile-dashboard-nav"
                        className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-gym-border shadow-2xl"
                    >
                        {sidebarContent}
                    </div>
                </div>
            )}

            <div className="flex min-h-screen flex-col lg:pl-64">
                <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-gym-border bg-gym-surface/95 px-4 py-3 backdrop-blur-sm sm:px-6 lg:px-8">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(true)}
                            aria-expanded={mobileMenuOpen}
                            aria-controls="mobile-dashboard-nav"
                            aria-label="Open navigation menu"
                            className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-gym-border bg-gym-card text-gym-ink transition-colors duration-150 hover:border-gym-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary lg:hidden"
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
                        <div className="min-w-0">
                            <p className="text-xs font-semibold tracking-wider text-gym-primary uppercase">
                                {portalLabel}
                            </p>
                            <h1 className="truncate font-display text-2xl font-bold tracking-wide text-gym-ink uppercase sm:text-3xl">
                                {title}
                            </h1>
                        </div>
                    </div>

                    {user && (
                        <div className="hidden items-center gap-3 sm:flex">
                            <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ${
                                    isPersonnel
                                        ? 'bg-gym-accent/15 text-gym-accent ring-1 ring-gym-accent/40'
                                        : 'bg-gym-primary/15 text-gym-primary-hover ring-1 ring-gym-primary/40'
                                }`}
                            >
                                {user.role}
                            </span>
                            <span className="max-w-44 truncate text-sm font-medium text-gym-subtle">{user.name}</span>
                        </div>
                    )}
                </header>

                <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
                    {status && (
                        <div
                            role="status"
                            className="mb-6 flex items-center gap-3 rounded-xl border border-gym-accent/40 bg-gym-accent/15 px-4 py-3 text-sm font-medium text-gym-accent"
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

import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useRef } from 'react';

import { type ProductItem, type ServicePackageItem, type SharedProps, formatPrice } from '@/types/auth';

interface WelcomeProps {
    products: ProductItem[];
    packages: ServicePackageItem[];
}

function BrandMark() {
    return (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-gym-primary text-gym-on-primary shadow-sm shadow-gym-primary/25">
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
    );
}

function ArrowRightIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4 shrink-0"
            aria-hidden="true"
        >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
        </svg>
    );
}

export default function Welcome({ products, packages }: WelcomeProps) {
    const { auth, name, status } = usePage<SharedProps>().props;
    const user = auth.user;
    const isPersonnel = user?.role === 'personnel';
    const dashboardHref = isPersonnel ? '/personnel/dashboard' : '/dashboard';
    const dashboardLabel = isPersonnel ? 'Personnel Console' : 'Member Dashboard';
    const brandName = name && name !== 'Laravel' ? name : 'GymBro';

    const headerRef = useRef<HTMLElement>(null);
    const innerRef = useRef<HTMLDivElement>(null);
    const menuRef = useRef<HTMLUListElement>(null);

    useEffect(() => {
        const header = headerRef.current;
        const inner = innerRef.current;
        const menu = menuRef.current;
        if (!header || !inner || !menu) return;

        const supportsPopover = Object.hasOwn(HTMLElement.prototype, 'popover');
        let lastHeaderWidth = 0;
        let rafId = 0;

        function measure(force = false) {
            if (!header || !inner || !menu) return;

            const currentWidth = header.clientWidth;
            const currentlyWide = header.classList.contains('is-wide');
            if (!force && !currentlyWide && currentWidth <= lastHeaderWidth) {
                lastHeaderWidth = currentWidth;
                return;
            }
            lastHeaderWidth = currentWidth;

            const wasOpen = supportsPopover ? menu.matches(':popover-open') : menu.classList.contains(':popover-open');

            header.classList.add('is-measuring');
            header.classList.add('is-wide');
            menu.removeAttribute('popover');

            const fits = inner.scrollWidth <= inner.clientWidth;

            if (fits) {
                menu.classList.remove(':popover-open');
            } else {
                header.classList.remove('is-wide');
                menu.setAttribute('popover', 'auto');
                if (wasOpen) {
                    if (supportsPopover) {
                        menu.showPopover();
                    } else {
                        menu.classList.add(':popover-open');
                    }
                }
            }

            cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(() => {
                header.classList.remove('is-measuring');
            });
        }

        measure(true);

        const observer = new ResizeObserver(() => measure(false));
        observer.observe(header);
        observer.observe(menu);

        function handleEscape(event: KeyboardEvent) {
            if (!supportsPopover && event.key === 'Escape' && menu?.classList.contains(':popover-open')) {
                menu.classList.remove(':popover-open');
            }
        }

        window.addEventListener('keydown', handleEscape);

        return () => {
            cancelAnimationFrame(rafId);
            observer.disconnect();
            window.removeEventListener('keydown', handleEscape);
        };
    }, [user]);

    function handleFallbackMenuToggle() {
        const menu = menuRef.current;
        if (!menu || Object.hasOwn(HTMLElement.prototype, 'popover')) return;
        menu.classList.toggle(':popover-open');
    }

    function closeMenuIfPopover() {
        const menu = menuRef.current;
        if (!menu || headerRef.current?.classList.contains('is-wide')) return;

        if (Object.hasOwn(HTMLElement.prototype, 'popover')) {
            if (menu.matches(':popover-open')) {
                menu.hidePopover();
            }
        } else {
            menu.classList.remove(':popover-open');
        }
    }

    const merchCount = products.filter((item) => item.category === 'merch').length;
    const supplementCount = products.filter((item) => item.category === 'supplement').length;

    return (
        <div className="flex min-h-dvh flex-col bg-gym-canvas font-sans text-gym-ink">
            <Head title={`${brandName} — Memberships, Coaching & Gear`} />

            <header
                ref={headerRef}
                className="site-header sticky top-0 z-30 border-b border-gym-border bg-gym-surface/95 backdrop-blur-sm"
            >
                <a
                    href="#hero-heading"
                    className="skip-link fixed top-3 left-3 z-50 rounded-lg bg-gym-primary px-4 py-2.5 text-sm font-bold text-gym-on-primary shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-ink"
                >
                    Skip to main content
                </a>

                <div
                    ref={innerRef}
                    className="header-inner mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8"
                >
                    <Link
                        href="/"
                        className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-primary"
                    >
                        <BrandMark />
                        <span className="font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                            {brandName}
                        </span>
                    </Link>

                    <nav className="site-nav" aria-label="Primary">
                        <button
                            type="button"
                            popoverTarget="site-menu"
                            popoverTargetAction="toggle"
                            aria-controls="site-menu"
                            onClick={handleFallbackMenuToggle}
                            className="menu-button inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-gym-border bg-gym-card px-3.5 py-2 text-sm font-semibold text-gym-ink transition-colors duration-150 hover:border-gym-primary/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-primary motion-reduce:transition-none"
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
                                <line x1="4" x2="20" y1="6" y2="6" />
                                <line x1="4" x2="20" y1="12" y2="12" />
                                <line x1="4" x2="20" y1="18" y2="18" />
                            </svg>
                            <span>Menu</span>
                        </button>

                        <ul id="site-menu" ref={menuRef} popover="auto" className="site-menu list-none">
                            <li>
                                <Link
                                    href="/"
                                    aria-current="page"
                                    onClick={closeMenuIfPopover}
                                    className="inline-flex min-h-11 w-full cursor-pointer items-center rounded-lg px-3.5 py-2 text-sm font-medium text-gym-subtle transition-colors duration-150 hover:bg-gym-card hover:text-gym-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-primary motion-reduce:transition-none"
                                >
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/store"
                                    onClick={closeMenuIfPopover}
                                    className="inline-flex min-h-11 w-full cursor-pointer items-center rounded-lg px-3.5 py-2 text-sm font-medium text-gym-subtle transition-colors duration-150 hover:bg-gym-card hover:text-gym-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-primary motion-reduce:transition-none"
                                >
                                    Store
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/packages"
                                    onClick={closeMenuIfPopover}
                                    className="inline-flex min-h-11 w-full cursor-pointer items-center rounded-lg px-3.5 py-2 text-sm font-medium text-gym-subtle transition-colors duration-150 hover:bg-gym-card hover:text-gym-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-primary motion-reduce:transition-none"
                                >
                                    Packages
                                </Link>
                            </li>

                            {user ? (
                                <li>
                                    <Link
                                        href={dashboardHref}
                                        onClick={closeMenuIfPopover}
                                        className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gym-primary px-4 py-2 text-sm font-bold tracking-wide text-gym-on-primary shadow-md shadow-gym-primary/20 transition-colors duration-150 hover:bg-gym-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-primary motion-reduce:transition-none"
                                    >
                                        <span>{dashboardLabel}</span>
                                        <ArrowRightIcon />
                                    </Link>
                                </li>
                            ) : (
                                <>
                                    <li>
                                        <Link
                                            href="/login"
                                            onClick={closeMenuIfPopover}
                                            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg border border-gym-border bg-gym-card px-4 py-2 text-sm font-semibold text-gym-ink transition-colors duration-150 hover:border-gym-primary/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-primary motion-reduce:transition-none"
                                        >
                                            Sign In
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            href="/register"
                                            onClick={closeMenuIfPopover}
                                            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-gym-primary px-4 py-2 text-sm font-bold tracking-wide text-gym-on-primary shadow-md shadow-gym-primary/20 transition-colors duration-150 hover:bg-gym-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-primary motion-reduce:transition-none"
                                        >
                                            Register
                                        </Link>
                                    </li>
                                </>
                            )}
                        </ul>
                    </nav>
                </div>
            </header>

            <main className="flex-1">
                {status && (
                    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
                        <div
                            role="status"
                            className="flex items-center gap-3 rounded-xl border border-gym-accent/40 bg-gym-accent/15 px-4 py-3 text-sm font-medium text-gym-accent"
                        >
                            <span className="size-2 shrink-0 rounded-full bg-gym-accent" aria-hidden="true" />
                            <span>{status}</span>
                        </div>
                    </div>
                )}

                {/* Hero */}
                <section className="relative overflow-hidden border-b border-gym-border">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-gym-primary/15 blur-3xl"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 -left-24 h-80 w-80 rounded-full bg-gym-accent/10 blur-3xl"
                    />

                    <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-24">
                        <div className="lg:col-span-7">
                            <p className="inline-flex items-center gap-2 rounded-full border border-gym-primary/40 bg-gym-primary/10 px-3.5 py-1.5 text-xs font-semibold tracking-widest text-gym-primary-hover uppercase">
                                <span className="size-2 rounded-full bg-gym-primary" aria-hidden="true" />
                                <span>Strength Floor · Coaching · Pro Shop</span>
                            </p>

                            <h1
                                id="hero-heading"
                                tabIndex={-1}
                                className="hero-display-title mt-5 font-display font-bold tracking-wide text-gym-ink uppercase focus:outline-none"
                            >
                                Train Hard. Scan In Fast. Fuel Every Session.
                            </h1>

                            <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-pretty text-gym-subtle sm:text-lg">
                                {brandName} brings your gym membership, 1-on-1 coaching plans, instant QR floor
                                check-in, and front-desk merch &amp; supplement reservations together in one place.
                            </p>

                            <div className="mt-8 flex flex-wrap items-center gap-3.5">
                                <Link
                                    href="/packages"
                                    className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gym-primary px-6 py-3 text-base font-bold tracking-wide text-gym-on-primary shadow-lg shadow-gym-primary/25 transition-colors duration-150 hover:bg-gym-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-primary motion-reduce:transition-none"
                                >
                                    <span>Explore Memberships</span>
                                    <ArrowRightIcon />
                                </Link>
                                <Link
                                    href="/store"
                                    className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-gym-border bg-gym-surface px-6 py-3 text-base font-semibold text-gym-ink transition-colors duration-150 hover:border-gym-primary/60 hover:bg-gym-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-primary motion-reduce:transition-none"
                                >
                                    <span>Shop Merch &amp; Supplements</span>
                                </Link>
                            </div>

                            {user && (
                                <div className="mt-7 flex flex-wrap items-center gap-3 rounded-xl border border-gym-border bg-gym-surface/80 px-4 py-3 text-sm">
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide uppercase ${
                                            isPersonnel
                                                ? 'bg-gym-accent/15 text-gym-accent ring-1 ring-gym-accent/40'
                                                : 'bg-gym-primary/15 text-gym-primary-hover ring-1 ring-gym-primary/40'
                                        }`}
                                    >
                                        {user.role}
                                    </span>
                                    <span className="text-gym-subtle">
                                        Signed in as <strong className="font-semibold text-gym-ink">{user.name}</strong>
                                    </span>
                                    <Link
                                        href={dashboardHref}
                                        className="ml-auto inline-flex items-center gap-1.5 font-semibold text-gym-primary underline-offset-4 hover:text-gym-primary-hover hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-primary"
                                    >
                                        <span>Open {dashboardLabel}</span>
                                        <ArrowRightIcon />
                                    </Link>
                                </div>
                            )}
                        </div>

                        <div className="lg:col-span-5">
                            <div className="rounded-2xl border border-gym-border bg-gym-surface p-6 shadow-2xl shadow-black/40 sm:p-7">
                                <p className="text-xs font-semibold tracking-widest text-gym-primary uppercase">
                                    All-In-One Gym Platform
                                </p>
                                <h2 className="mt-1.5 font-display text-3xl font-bold tracking-wide text-balance text-gym-ink uppercase">
                                    Built For Members &amp; Front Desk
                                </h2>

                                <dl className="mt-6 grid grid-cols-2 gap-3.5">
                                    <div className="rounded-xl border border-gym-border bg-gym-canvas/70 p-4">
                                        <dt className="text-xs font-semibold tracking-wider text-gym-subtle uppercase">
                                            Active Plans
                                        </dt>
                                        <dd className="mt-1 font-display text-4xl font-bold tabular-nums text-gym-primary">
                                            {packages.length}
                                        </dd>
                                    </div>
                                    <div className="rounded-xl border border-gym-border bg-gym-canvas/70 p-4">
                                        <dt className="text-xs font-semibold tracking-wider text-gym-subtle uppercase">
                                            Featured Gear
                                        </dt>
                                        <dd className="mt-1 font-display text-4xl font-bold tabular-nums text-gym-accent">
                                            {products.length}
                                        </dd>
                                    </div>
                                </dl>

                                <ul role="list" className="mt-5 flex list-none flex-col gap-3 text-sm text-gym-subtle">
                                    <li className="flex items-start gap-3 rounded-xl border border-gym-border/80 bg-gym-card/60 px-4 py-3">
                                        <span
                                            className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-gym-primary/15 text-gym-primary"
                                            aria-hidden="true"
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
                                                <rect width="5" height="5" x="3" y="3" rx="1" />
                                                <rect width="5" height="5" x="16" y="3" rx="1" />
                                                <rect width="5" height="5" x="3" y="16" rx="1" />
                                                <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
                                                <path d="M21 21v.01" />
                                                <path d="M12 7v3a2 2 0 0 1-2 2H7" />
                                            </svg>
                                        </span>
                                        <div>
                                            <p className="font-semibold text-gym-ink">QR Gate Check-In</p>
                                            <p className="mt-0.5 text-pretty">
                                                Scan in on arrival with real-time membership validation.
                                            </p>
                                        </div>
                                    </li>
                                    <li className="flex items-start gap-3 rounded-xl border border-gym-border/80 bg-gym-card/60 px-4 py-3">
                                        <span
                                            className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-gym-accent/15 text-gym-accent"
                                            aria-hidden="true"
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
                                                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                                                <path d="M3 6h18" />
                                                <path d="M16 10a4 4 0 0 1-8 0" />
                                            </svg>
                                        </span>
                                        <div>
                                            <p className="font-semibold text-gym-ink">Reserve Online, Pay At Desk</p>
                                            <p className="mt-0.5 text-pretty">
                                                {merchCount > 0 || supplementCount > 0
                                                    ? `Browse ${merchCount} merch & ${supplementCount} supplement picks ready for pickup.`
                                                    : 'Lock in apparel and supplements before your workout.'}
                                            </p>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Membership & Coaching Packages Preview */}
                <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-xs font-semibold tracking-widest text-gym-primary uppercase">
                                Memberships &amp; 1-on-1 Coaching
                            </p>
                            <h2 className="mt-1 font-display text-3xl font-bold tracking-wide text-balance text-gym-ink uppercase sm:text-4xl">
                                Membership &amp; Coaching Packages
                            </h2>
                            <p className="mt-1.5 max-w-[60ch] text-sm leading-relaxed text-pretty text-gym-subtle sm:text-base">
                                Pick a flexible floor membership or pair up with dedicated personal coaching.
                            </p>
                        </div>

                        <Link
                            href="/packages"
                            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-gym-border bg-gym-surface px-4 py-2 text-sm font-semibold text-gym-ink transition-colors duration-150 hover:border-gym-primary/60 hover:bg-gym-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-primary motion-reduce:transition-none"
                        >
                            <span>View All Packages</span>
                            <ArrowRightIcon />
                        </Link>
                    </div>

                    {packages.length === 0 ? (
                        <div className="mt-8 rounded-2xl border border-dashed border-gym-border bg-gym-surface p-10 text-center">
                            <p className="font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                                Packages Coming Soon
                            </p>
                            <p className="mx-auto mt-2 max-w-[50ch] text-sm text-pretty text-gym-subtle">
                                Check back soon or visit the front desk for current membership and coaching rates.
                            </p>
                        </div>
                    ) : (
                        <ul role="list" className="gym-card-grid mt-8 list-none">
                            {packages.map((pkg) => {
                                const isCoaching = pkg.package_type === 'coaching';

                                return (
                                    <li key={pkg.id} className="gym-card-item">
                                        <article className="gym-preview-card rounded-2xl border border-gym-border bg-gym-surface p-6 shadow-lg shadow-black/25 transition-colors duration-150 motion-reduce:transition-none">
                                            <header>
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ${
                                                            isCoaching
                                                                ? 'bg-gym-accent/15 text-gym-accent ring-1 ring-gym-accent/40'
                                                                : 'bg-gym-primary/15 text-gym-primary-hover ring-1 ring-gym-primary/40'
                                                        }`}
                                                    >
                                                        {pkg.package_type}
                                                    </span>
                                                    <span className="text-xs font-semibold tracking-wide text-gym-subtle uppercase">
                                                        {pkg.duration_days} Days
                                                    </span>
                                                </div>

                                                <h3 className="mt-4 font-display text-3xl font-bold tracking-wide text-balance text-gym-ink uppercase">
                                                    <Link href="/packages" className="card-link">
                                                        {pkg.name}
                                                    </Link>
                                                </h3>
                                            </header>

                                            <div>
                                                <p className="font-display text-4xl font-bold tabular-nums text-gym-primary">
                                                    {formatPrice(pkg.price_cents)}
                                                </p>
                                                <p className="mt-2.5 text-sm leading-relaxed text-pretty text-gym-subtle">
                                                    {pkg.description ??
                                                        'Full access package activated upon front-desk approval.'}
                                                </p>
                                            </div>

                                            <footer className="flex items-center justify-between border-t border-gym-border/70 pt-4 text-sm font-semibold text-gym-primary-hover">
                                                <span>Explore plan</span>
                                                <ArrowRightIcon />
                                            </footer>
                                        </article>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>

                {/* Featured Merch & Supplements Preview */}
                <section className="border-t border-gym-border bg-gym-surface/40">
                    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <p className="text-xs font-semibold tracking-widest text-gym-primary uppercase">
                                    GymBro Storefront
                                </p>
                                <h2 className="mt-1 font-display text-3xl font-bold tracking-wide text-balance text-gym-ink uppercase sm:text-4xl">
                                    Featured Merch &amp; Supplements
                                </h2>
                                <p className="mt-1.5 max-w-[60ch] text-sm leading-relaxed text-pretty text-gym-subtle sm:text-base">
                                    Heavyweight pump covers, lifting straps, and clean performance fuel ready for
                                    front-desk pickup.
                                </p>
                            </div>

                            <Link
                                href="/store"
                                className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-gym-primary px-4 py-2 text-sm font-bold tracking-wide text-gym-on-primary shadow-md shadow-gym-primary/20 transition-colors duration-150 hover:bg-gym-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-primary motion-reduce:transition-none"
                            >
                                <span>Visit Storefront</span>
                                <ArrowRightIcon />
                            </Link>
                        </div>

                        {products.length === 0 ? (
                            <div className="mt-8 rounded-2xl border border-dashed border-gym-border bg-gym-surface p-10 text-center">
                                <p className="font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                                    Pro Shop Restocking
                                </p>
                                <p className="mx-auto mt-2 max-w-[50ch] text-sm text-pretty text-gym-subtle">
                                    New apparel drops and supplement inventory are on the way.
                                </p>
                            </div>
                        ) : (
                            <ul role="list" className="gym-card-grid mt-8 list-none">
                                {products.map((product) => {
                                    const outOfStock = product.stock <= 0;
                                    const isSupplement = product.category === 'supplement';

                                    return (
                                        <li key={product.id} className="gym-card-item">
                                            <article className="gym-preview-card rounded-2xl border border-gym-border bg-gym-surface p-6 shadow-lg shadow-black/25 transition-colors duration-150 motion-reduce:transition-none">
                                                <header>
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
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

                                                    <h3 className="mt-4 font-display text-2xl font-bold tracking-wide text-balance text-gym-ink uppercase">
                                                        <Link href="/store" className="card-link">
                                                            {product.name}
                                                        </Link>
                                                    </h3>
                                                </header>

                                                <div>
                                                    {product.variant && (
                                                        <p className="text-xs font-semibold tracking-wider text-gym-subtle uppercase">
                                                            {product.variant}
                                                        </p>
                                                    )}
                                                    <p className="mt-2 font-display text-3xl font-bold tabular-nums text-gym-primary">
                                                        {formatPrice(product.price_cents)}
                                                    </p>
                                                    {product.description && (
                                                        <p className="mt-2 text-sm leading-relaxed text-pretty text-gym-subtle">
                                                            {product.description}
                                                        </p>
                                                    )}
                                                </div>

                                                <footer className="flex items-center justify-between border-t border-gym-border/70 pt-4 text-sm font-semibold text-gym-primary-hover">
                                                    <span>View in store</span>
                                                    <ArrowRightIcon />
                                                </footer>
                                            </article>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                </section>
            </main>

            <footer className="border-t border-gym-border bg-gym-surface">
                <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3">
                        <BrandMark />
                        <div>
                            <p className="font-display text-xl font-bold tracking-wide text-gym-ink uppercase">
                                {brandName}
                            </p>
                            <p className="text-xs text-gym-subtle">
                                Memberships · 1-on-1 Coaching · Merch &amp; Supplements
                            </p>
                        </div>
                    </div>

                    <nav aria-label="Footer" className="flex flex-wrap items-center gap-4 text-sm">
                        <Link
                            href="/store"
                            className="inline-flex min-h-11 items-center font-medium text-gym-subtle hover:text-gym-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-primary"
                        >
                            Store
                        </Link>
                        <Link
                            href="/packages"
                            className="inline-flex min-h-11 items-center font-medium text-gym-subtle hover:text-gym-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-primary"
                        >
                            Packages
                        </Link>
                        {user ? (
                            <Link
                                href={dashboardHref}
                                className="inline-flex min-h-11 items-center font-semibold text-gym-primary hover:text-gym-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-primary"
                            >
                                {dashboardLabel}
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="inline-flex min-h-11 items-center font-medium text-gym-subtle hover:text-gym-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-primary"
                                >
                                    Sign In
                                </Link>
                                <Link
                                    href="/register"
                                    className="inline-flex min-h-11 items-center font-semibold text-gym-primary hover:text-gym-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gym-primary"
                                >
                                    Register
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
            </footer>
        </div>
    );
}

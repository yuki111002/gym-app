import { Head, Link, router, usePage } from '@inertiajs/react';
import { type MouseEvent, type PointerEvent, useCallback, useEffect, useRef, useState } from 'react';

import MagneticButton from '@/components/MagneticButton';
import TiltCard from '@/components/TiltCard';
import { type ProductItem, type ServicePackageItem, type SharedProps } from '@/types/auth';

import gymFloorPhoto from '../../images/hero-gymbro.jpg';

interface WelcomeProps {
    products: ProductItem[];
    packages: ServicePackageItem[];
}

type SectionId = 'hero-heading' | 'explore' | 'about-us';

const NAV_SECTIONS: readonly { id: SectionId; label: string }[] = [
    { id: 'hero-heading', label: 'Home' },
    { id: 'explore', label: 'Explore' },
    { id: 'about-us', label: 'About Us' },
];

interface ProgramItem {
    index: string;
    id: string;
    title: string;
    description: string;
}

const PROGRAMS: readonly ProgramItem[] = [
    {
        index: '01',
        id: 'strength',
        title: 'Strength Training',
        description: 'Heavy barbell racks, calibrated plates, and free-weight stations built for real strength gains.',
    },
    {
        index: '02',
        id: 'cardio',
        title: 'Cardio Training',
        description:
            'Rowers, air bikes, and structured cardio blocks built to boost stamina without beating up your joints.',
    },
    {
        index: '03',
        id: 'fat-burning',
        title: 'Fat Burning',
        description: 'Coach-led circuit intervals and sled work that burn fat while keeping your muscle.',
    },
    {
        index: '04',
        id: 'health-fitness',
        title: 'Health & Fitness',
        description:
            'Mobility drills, core work, and full-body routines built for busy schedules and everyday fitness.',
    },
];

const FACILITY_SLIDE_DURATION_MS = 10_000;

interface FacilitySlide {
    id: string;
    index: string;
    zone: string;
    title: string;
    caption: string;
    tallImageSrc: string;
    tallImageAlt: string;
    wideImageSrc: string;
    wideImageAlt: string;
    wideMonochrome?: boolean;
}

const FACILITY_SLIDES: readonly FacilitySlide[] = [
    {
        id: 'lifting-platforms',
        index: '01',
        zone: 'Lifting Platforms',
        title: 'Dedicated Deadlift & Squat Platforms',
        caption:
            'Shock-absorbing oak-and-rubber lifting bays with competition bars and wide lane spacing so you never wait on a rack.',
        tallImageSrc: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=80',
        tallImageAlt: 'High-contrast dark view of commercial dumbbells, racks, and lifting floor lanes',
        wideImageSrc: gymFloorPhoto,
        wideImageAlt:
            'Athlete setting up a barbell deadlift on an oak-and-rubber platform inside the dark concrete gym floor',
    },
    {
        id: 'free-weights',
        index: '02',
        zone: 'Free Weights & Racks',
        title: 'Full-Run Dumbbells & Heavy Iron',
        caption:
            'Organized multi-tier dumbbell rows, knurled specialty bars, and commercial benches maintained daily by floor staff.',
        tallImageSrc: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=80',
        tallImageAlt: 'High-contrast monochrome barbell loaded with iron weight plates on the strength floor',
        wideImageSrc: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=1200&q=80',
        wideImageAlt:
            'High-contrast monochrome view of commercial strength racks and free-weight benches on the gym floor',
        wideMonochrome: true,
    },
    {
        id: 'conditioning-zone',
        index: '03',
        zone: 'Conditioning & Recovery',
        title: 'Spacious Cardio & Functional Floor',
        caption: 'Air-conditioned cardio deck, rowers, and open turf with plenty of room to move between sets.',
        tallImageSrc: 'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=1000&q=80',
        tallImageAlt: 'High-contrast dark studio conditioning zone with functional training rigs and pull-up stations',
        wideImageSrc: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=1200&q=80',
        wideImageAlt: 'Wide monochrome view of modern cardio machines and functional conditioning lanes',
        wideMonochrome: true,
    },
];

const ORGANIZATION_PILLARS = [
    {
        index: '01',
        title: 'Built for Consistency',
        description:
            'Early-to-late hours, clean gear, and open floor space so showing up and getting a lift in stays easy.',
    },
    {
        index: '02',
        title: 'Coach-Backed Progress',
        description:
            'Clear 30-day memberships and 1-on-1 coaching with real coaches on the floor and no lock-in contracts.',
    },
    {
        index: '03',
        title: 'Simple Front-Desk Check-In',
        description:
            'Daily QR check-in at the door plus online merch and supplement orders ready for front-desk pickup.',
    },
] as const;

function GymBrandMark() {
    return (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-obsidian-orange text-obsidian shadow-sm shadow-obsidian-orange/30">
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4.5"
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

export default function Welcome({ products, packages }: WelcomeProps) {
    const { auth, name, status, errors } = usePage<SharedProps>().props;
    const user = auth.user;
    const isPersonnel = user?.role === 'personnel';
    const dashboardHref = isPersonnel ? '/personnel/dashboard' : '/dashboard';
    const dashboardLabel = isPersonnel ? 'Personnel Console' : 'Dashboard';
    const brandName = name && name !== 'Laravel' ? name : 'GymBro';

    const [navigating, setNavigating] = useState(false);
    const [facilityIndex, setFacilityIndex] = useState(0);
    const [activeSection, setActiveSection] = useState<SectionId>('hero-heading');
    const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });

    const headerRef = useRef<HTMLElement>(null);
    const innerRef = useRef<HTMLDivElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const pillTrackRef = useRef<HTMLUListElement>(null);
    const heroSectionRef = useRef<HTMLElement>(null);
    const leftProgressRef = useRef<HTMLDivElement>(null);
    const rightProgressRef = useRef<HTMLDivElement>(null);
    const facilityElapsedRef = useRef(0);
    const navLinkRefs = useRef<Record<SectionId, HTMLAnchorElement | null>>({
        'hero-heading': null,
        explore: null,
        'about-us': null,
    });
    const scrollLockUntilRef = useRef(0);

    const setFacilityProgress = useCallback((ratio: number) => {
        const clamped = Math.max(0, Math.min(1, ratio));
        const transformValue = `scaleX(${clamped.toFixed(4)})`;
        if (leftProgressRef.current) leftProgressRef.current.style.transform = transformValue;
        if (rightProgressRef.current) rightProgressRef.current.style.transform = transformValue;
    }, []);

    const syncIndicator = useCallback((sectionId: SectionId) => {
        const header = headerRef.current;
        const activeLink = navLinkRefs.current[sectionId];
        if (!header?.classList.contains('is-wide') || !activeLink) {
            setIndicator((prev) => (prev.ready ? { ...prev, ready: false } : prev));
            return;
        }

        const left = activeLink.offsetLeft;
        const width = activeLink.offsetWidth;
        setIndicator((prev) =>
            prev.left === left && prev.width === width && prev.ready === width > 0
                ? prev
                : { left, width, ready: width > 0 },
        );
    }, []);

    const activeSectionRef = useRef<SectionId>(activeSection);
    activeSectionRef.current = activeSection;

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

            syncIndicator(activeSectionRef.current);

            cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(() => {
                header.classList.remove('is-measuring');
            });
        }

        measure(true);

        const observer = new ResizeObserver(() => measure(false));
        observer.observe(header);
        observer.observe(menu);

        let fontsActive = true;
        void document.fonts?.ready.then(() => {
            if (fontsActive) {
                measure(true);
            }
        });

        function handleEscape(event: KeyboardEvent) {
            if (!supportsPopover && event.key === 'Escape' && menu?.classList.contains(':popover-open')) {
                menu.classList.remove(':popover-open');
            }
        }

        window.addEventListener('keydown', handleEscape);

        return () => {
            fontsActive = false;
            cancelAnimationFrame(rafId);
            observer.disconnect();
            window.removeEventListener('keydown', handleEscape);
        };
    }, [user, syncIndicator]);

    useEffect(() => {
        syncIndicator(activeSection);

        const track = pillTrackRef.current;
        if (!track) return;

        const observer = new ResizeObserver(() => syncIndicator(activeSection));
        observer.observe(track);

        return () => observer.disconnect();
    }, [activeSection, syncIndicator]);

    useEffect(() => {
        const targets: { id: SectionId; element: HTMLElement }[] = [];
        const heroElement = heroSectionRef.current ?? document.getElementById('hero-heading');
        if (heroElement) targets.push({ id: 'hero-heading', element: heroElement });

        for (const id of ['explore', 'about-us'] as const) {
            const element = document.getElementById(id);
            if (element) targets.push({ id, element });
        }

        if (targets.length === 0) return;

        const elementToSection = new Map<Element, SectionId>(targets.map(({ id, element }) => [element, id]));
        const ratios = new Map<SectionId, number>();

        function resolveActiveSection() {
            if (Date.now() < scrollLockUntilRef.current) return;

            if (window.scrollY <= 32) {
                setActiveSection('hero-heading');
                return;
            }

            if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 32) {
                setActiveSection('about-us');
                return;
            }

            let bestId: SectionId | null = null;
            let bestRatio = 0;

            for (const { id } of targets) {
                const ratio = ratios.get(id) ?? 0;
                if (ratio > bestRatio) {
                    bestRatio = ratio;
                    bestId = id;
                }
            }

            if (bestId) {
                setActiveSection(bestId);
                return;
            }

            const readingLine = window.innerHeight * 0.4;
            let fallbackId: SectionId = 'hero-heading';
            for (const { id, element } of targets) {
                if (element.getBoundingClientRect().top <= readingLine) {
                    fallbackId = id;
                }
            }
            setActiveSection(fallbackId);
        }

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    const id = elementToSection.get(entry.target);
                    if (id) {
                        ratios.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
                    }
                }
                resolveActiveSection();
            },
            {
                rootMargin: '-18% 0px -45% 0px',
                threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
            },
        );

        for (const { element } of targets) {
            observer.observe(element);
        }

        function handleScroll() {
            resolveActiveSection();
        }

        function handleScrollEnd() {
            scrollLockUntilRef.current = 0;
            resolveActiveSection();
        }

        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('scrollend', handleScrollEnd, { passive: true });
        resolveActiveSection();

        return () => {
            observer.disconnect();
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('scrollend', handleScrollEnd);
        };
    }, []);

    useEffect(() => {
        const removeStart = router.on('start', () => setNavigating(true));
        const removeFinish = router.on('finish', () => setNavigating(false));

        return () => {
            removeStart();
            removeFinish();
        };
    }, []);

    useEffect(() => {
        const section = heroSectionRef.current;
        if (!section) return;

        const finePointerQuery = window.matchMedia('(pointer: fine)');
        const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

        let enabled = false;
        let rafId = 0;
        let targetX = 0;
        let targetY = 0;
        let currentX = 0;
        let currentY = 0;

        function applyVars(x: number, y: number) {
            if (!section) return;
            section.style.setProperty('--px', x.toFixed(4));
            section.style.setProperty('--py', y.toFixed(4));
        }

        function tick() {
            rafId = 0;
            if (!section || !enabled) return;

            const ease = 0.09;
            currentX += (targetX - currentX) * ease;
            currentY += (targetY - currentY) * ease;

            if (Math.abs(targetX - currentX) < 0.001 && Math.abs(targetY - currentY) < 0.001) {
                currentX = targetX;
                currentY = targetY;
                applyVars(currentX, currentY);
                if (targetX === 0 && targetY === 0) {
                    section.dataset.parallaxActive = 'false';
                }
                return;
            }

            applyVars(currentX, currentY);
            rafId = requestAnimationFrame(tick);
        }

        function scheduleTick() {
            if (!rafId) {
                rafId = requestAnimationFrame(tick);
            }
        }

        function syncEnabled() {
            enabled = finePointerQuery.matches && !reducedMotionQuery.matches;
            if (!enabled) {
                cancelAnimationFrame(rafId);
                rafId = 0;
                targetX = 0;
                targetY = 0;
                currentX = 0;
                currentY = 0;
                applyVars(0, 0);
                if (section) {
                    section.dataset.parallaxActive = 'false';
                }
            }
        }

        function handlePointerMove(event: globalThis.PointerEvent) {
            if (!enabled || event.pointerType !== 'mouse' || !section) return;

            const rect = section.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return;

            const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
            targetX = Math.max(-1, Math.min(1, nx));
            targetY = Math.max(-1, Math.min(1, ny));
            section.dataset.parallaxActive = 'true';
            scheduleTick();
        }

        function handlePointerReset() {
            if (!enabled) return;
            targetX = 0;
            targetY = 0;
            scheduleTick();
        }

        syncEnabled();
        finePointerQuery.addEventListener('change', syncEnabled);
        reducedMotionQuery.addEventListener('change', syncEnabled);
        section.addEventListener('pointermove', handlePointerMove);
        section.addEventListener('pointerleave', handlePointerReset);
        section.addEventListener('pointercancel', handlePointerReset);

        return () => {
            cancelAnimationFrame(rafId);
            finePointerQuery.removeEventListener('change', syncEnabled);
            reducedMotionQuery.removeEventListener('change', syncEnabled);
            section.removeEventListener('pointermove', handlePointerMove);
            section.removeEventListener('pointerleave', handlePointerReset);
            section.removeEventListener('pointercancel', handlePointerReset);
        };
    }, []);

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

    function handleSectionClick(event: MouseEvent<HTMLAnchorElement>, sectionId: SectionId) {
        event.preventDefault();
        closeMenuIfPopover();
        setActiveSection(sectionId);
        scrollLockUntilRef.current = Date.now() + 750;

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const behavior: ScrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';
        const targetEl = document.getElementById(sectionId);

        if (sectionId === 'hero-heading') {
            window.scrollTo({ top: 0, behavior });
            window.history.replaceState(null, '', window.location.pathname);
        } else if (targetEl) {
            const headerOffset = headerRef.current?.offsetHeight ?? 72;
            const targetTop = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - headerOffset);
            window.scrollTo({ top: targetTop, behavior });
            window.history.replaceState(null, '', `#${sectionId}`);
        }

        targetEl?.focus({ preventScroll: true });
    }

    useEffect(() => {
        const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        let rafId = 0;
        let intervalId = 0;
        let lastTime = performance.now();

        function clearTimers() {
            cancelAnimationFrame(rafId);
            rafId = 0;
            window.clearInterval(intervalId);
            intervalId = 0;
        }

        function startTimer() {
            clearTimers();

            if (reducedMotionQuery.matches) {
                setFacilityProgress(0);
                intervalId = window.setInterval(() => {
                    facilityElapsedRef.current += 1000;
                    if (facilityElapsedRef.current >= FACILITY_SLIDE_DURATION_MS) {
                        facilityElapsedRef.current = 0;
                        setFacilityIndex((prev) => (prev + 1) % FACILITY_SLIDES.length);
                    }
                }, 1000);
                return;
            }

            lastTime = performance.now();

            function tick(now: number) {
                const dt = Math.min(Math.max(now - lastTime, 0), 100);
                lastTime = now;
                facilityElapsedRef.current += dt;

                if (facilityElapsedRef.current >= FACILITY_SLIDE_DURATION_MS) {
                    facilityElapsedRef.current = 0;
                    setFacilityProgress(0);
                    setFacilityIndex((prev) => (prev + 1) % FACILITY_SLIDES.length);
                } else {
                    setFacilityProgress(facilityElapsedRef.current / FACILITY_SLIDE_DURATION_MS);
                }

                rafId = requestAnimationFrame(tick);
            }

            rafId = requestAnimationFrame(tick);
        }

        startTimer();
        reducedMotionQuery.addEventListener('change', startTimer);

        return () => {
            clearTimers();
            reducedMotionQuery.removeEventListener('change', startTimer);
        };
    }, [setFacilityProgress]);

    function handleSpotlightMove(event: PointerEvent<HTMLElement>) {
        if (event.pointerType !== 'mouse') return;
        if (!window.matchMedia('(pointer: fine)').matches) return;

        const el = event.currentTarget;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const mx = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
        const my = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
        el.dataset.spotlightActive = 'true';
        el.style.setProperty('--mx', `${mx.toFixed(1)}%`);
        el.style.setProperty('--my', `${my.toFixed(1)}%`);
    }

    function handleSpotlightLeave(event: PointerEvent<HTMLElement>) {
        event.currentTarget.dataset.spotlightActive = 'false';
    }

    const activeFacility = FACILITY_SLIDES[facilityIndex];

    function showPreviousFacility() {
        facilityElapsedRef.current = 0;
        setFacilityProgress(0);
        setFacilityIndex((prev) => (prev === 0 ? FACILITY_SLIDES.length - 1 : prev - 1));
    }

    function showNextFacility() {
        facilityElapsedRef.current = 0;
        setFacilityProgress(0);
        setFacilityIndex((prev) => (prev === FACILITY_SLIDES.length - 1 ? 0 : prev + 1));
    }

    const errorMessages =
        errors && typeof errors === 'object'
            ? Object.values(errors as Record<string, unknown>).filter((msg): msg is string => typeof msg === 'string')
            : [];

    const catalogSummary =
        packages.length > 0 || products.length > 0
            ? `${packages.length} active membership & coaching ${packages.length === 1 ? 'plan' : 'plans'} · ${products.length} featured pro-shop ${products.length === 1 ? 'item' : 'items'} ready for front-desk pickup.`
            : 'Browse 30-day memberships, 1-on-1 coaching plans, and pro-shop gear ready for front-desk pickup.';

    return (
        <div className="flex min-h-dvh flex-col bg-obsidian font-sans text-obsidian-ink">
            <Head title={`${brandName} | Affordable and Reliable Fitness`} />

            {navigating && (
                <div role="status" aria-live="polite" className="fixed inset-x-0 top-0 z-50 h-1 bg-obsidian-orange">
                    <span className="sr-only">Loading page</span>
                </div>
            )}

            {/* Sticky Frosted-Glass Top Navbar */}
            <header
                ref={headerRef}
                className="obsidian-header sticky top-0 z-30 border-b border-white/10 bg-neutral-950/55 backdrop-blur-xl"
            >
                <a
                    href="#hero-heading"
                    className="skip-link fixed top-3 left-3 z-50 rounded-full bg-obsidian-orange px-4 py-2.5 text-sm font-semibold text-obsidian focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                    Skip to main content
                </a>

                <div
                    ref={innerRef}
                    className="header-inner mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8"
                >
                    <Link
                        href="/"
                        className="inline-flex min-h-11 items-center gap-2.5 rounded-full pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                    >
                        <GymBrandMark />
                        <span className="font-display text-2xl font-bold tracking-wider text-obsidian-ink uppercase">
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
                            className="menu-button inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-2 font-sans text-sm font-medium tracking-wide text-obsidian-ink transition-colors duration-200 hover:border-obsidian-orange/60 hover:bg-white/14 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange motion-reduce:transition-none"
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

                        <div id="site-menu" ref={menuRef} popover="auto" className="site-menu">
                            <ul
                                ref={pillTrackRef}
                                className={`nav-pill-track list-none ${indicator.ready ? 'has-indicator' : ''}`}
                            >
                                <li
                                    aria-hidden="true"
                                    className="nav-active-indicator"
                                    style={{
                                        transform: `translate3d(${indicator.left}px, 0, 0)`,
                                        width: `${indicator.width}px`,
                                        opacity: indicator.ready ? 1 : 0,
                                    }}
                                />
                                {NAV_SECTIONS.map((section) => {
                                    const isActive = activeSection === section.id;
                                    return (
                                        <li key={section.id}>
                                            <a
                                                ref={(element) => {
                                                    navLinkRefs.current[section.id] = element;
                                                }}
                                                href={`#${section.id}`}
                                                aria-current={isActive ? 'true' : undefined}
                                                onClick={(event) => handleSectionClick(event, section.id)}
                                                className={`inline-flex min-h-10 w-full items-center justify-center rounded-full px-4 py-2 font-sans text-sm tracking-wide transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange motion-reduce:transition-none ${
                                                    isActive
                                                        ? 'font-semibold text-white'
                                                        : 'font-medium text-obsidian-subtle hover:bg-white/[0.06] hover:text-white'
                                                }`}
                                            >
                                                {section.label}
                                            </a>
                                        </li>
                                    );
                                })}
                            </ul>

                            <div className="nav-actions">
                                {user ? (
                                    <MagneticButton>
                                        <Link
                                            href={dashboardHref}
                                            onClick={closeMenuIfPopover}
                                            className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-obsidian-orange px-5 py-2 font-sans text-sm font-semibold tracking-wide text-obsidian transition-[background-color,box-shadow] duration-200 hover:bg-obsidian-orange-light hover:shadow-[0_0_20px_rgba(249,115,22,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
                                        >
                                            {dashboardLabel}
                                        </Link>
                                    </MagneticButton>
                                ) : (
                                    <>
                                        <MagneticButton>
                                            <Link
                                                href="/login"
                                                onClick={closeMenuIfPopover}
                                                className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-white px-5 py-2 font-sans text-sm font-semibold tracking-wide text-neutral-950 transition-colors duration-200 hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange motion-reduce:transition-none"
                                            >
                                                Log in
                                            </Link>
                                        </MagneticButton>
                                        <MagneticButton>
                                            <Link
                                                href="/register"
                                                onClick={closeMenuIfPopover}
                                                className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-obsidian-orange px-5 py-2 font-sans text-sm font-semibold tracking-wide text-obsidian transition-[background-color,box-shadow] duration-200 hover:bg-obsidian-orange-light hover:shadow-[0_0_20px_rgba(249,115,22,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
                                            >
                                                Join today
                                            </Link>
                                        </MagneticButton>
                                    </>
                                )}
                            </div>
                        </div>
                    </nav>
                </div>
            </header>

            <main className="flex-1">
                {(status || errorMessages.length > 0) && (
                    <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
                        {status && (
                            <div
                                role="status"
                                className="rounded-xl border border-gym-accent/40 bg-gym-accent/12 px-4 py-3 text-sm font-medium text-gym-accent"
                            >
                                {status}
                            </div>
                        )}
                        {errorMessages.length > 0 && (
                            <div
                                role="alert"
                                className="mt-2 rounded-xl border border-gym-danger/50 bg-gym-danger/12 px-4 py-3 text-sm font-medium text-gym-danger"
                            >
                                {errorMessages[0]}
                            </div>
                        )}
                    </div>
                )}

                {/* Obsidian + Warm Orange Athletic Hero (3D Pointer Parallax Stage) */}
                <section
                    ref={heroSectionRef}
                    className="obsidian-hero-parallax relative isolate flex flex-col items-center justify-start overflow-clip border-b border-obsidian-line bg-obsidian pt-8 sm:pt-10 lg:pt-12"
                >
                    {/* Warm orange radial glow centered behind the focal subject */}
                    <div
                        aria-hidden="true"
                        className="obsidian-hero-glow obsidian-parallax-bg pointer-events-none absolute inset-0"
                    />

                    {/* Centered Single-Line Hero Headline + Authentic Single-Line Subtitle */}
                    <div className="obsidian-parallax-text relative z-20 mx-auto flex w-full max-w-6xl flex-col items-center px-5 text-center sm:px-8">
                        <h1
                            id="hero-heading"
                            tabIndex={-1}
                            className="obsidian-hero-title hero-enter-title font-display font-bold text-obsidian-ink uppercase focus:outline-none lg:whitespace-nowrap"
                        >
                            Affordable &amp; Reliable <span className="text-obsidian-orange">Fitness</span>
                        </h1>

                        <p className="hero-enter-sub mt-3 max-w-[60ch] text-base leading-relaxed text-pretty text-obsidian-subtle sm:text-lg lg:max-w-none lg:whitespace-nowrap">
                            Train on your schedule with QR check-in, 1-on-1 coaching, and front-desk merch pickup.
                        </p>

                        {user && (
                            <p className="hero-enter-sub mt-3 text-sm text-obsidian-muted">
                                Signed in as <strong className="font-semibold text-obsidian-ink">{user.name}</strong> (
                                {user.role}).{' '}
                                <Link
                                    href={dashboardHref}
                                    className="font-semibold text-obsidian-orange-light underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                                >
                                    Open {dashboardLabel}
                                </Link>
                            </p>
                        )}
                    </div>

                    {/* Central Focal Stage: FITNESS Watermark (z-0) -> Dark Occlusion (z-[5]) -> Studio Athlete Blend (z-10) */}
                    <div className="relative mx-auto mt-2 flex w-full max-w-7xl items-end justify-center px-4 sm:-mt-2">
                        <p
                            aria-hidden="true"
                            className="hero-enter-stage obsidian-parallax-bg pointer-events-none absolute inset-x-0 bottom-[22%] z-0 select-none text-center font-display text-[clamp(6.5rem,22vw,19.5rem)] leading-[0.82] font-bold tracking-[0.06em] text-white/[0.08] uppercase sm:bottom-[18%]"
                        >
                            FITNESS
                        </p>

                        <div
                            aria-hidden="true"
                            className="hero-enter-stage obsidian-athlete-occlusion obsidian-parallax-fg pointer-events-none absolute bottom-0 z-[5] aspect-[4/5] w-[min(92vw,26rem)] sm:w-[30rem] lg:w-[35rem]"
                        />

                        <img
                            src="/images/hero-athlete.png?v=2"
                            alt="GymBro strength athlete holding dumbbells"
                            width={740}
                            height={492}
                            fetchPriority="high"
                            className="obsidian-athlete-fade hero-enter-stage obsidian-parallax-fg relative z-10 mx-auto block aspect-[4/5] w-[min(92vw,26rem)] select-none object-cover object-[86%_top] mix-blend-lighten contrast-110 brightness-95 sm:w-[30rem] lg:w-[35rem]"
                        />
                    </div>
                </section>

                {/* Section: Explore (#explore) */}
                <section
                    id="explore"
                    tabIndex={-1}
                    className="scroll-mt-[4.5rem] border-b border-obsidian-line bg-obsidian focus:outline-none"
                >
                    <div className="mx-auto max-w-7xl px-5 pt-10 pb-20 sm:px-8 sm:pt-12 sm:pb-24 lg:px-10 lg:pt-14 lg:pb-28">
                        {/* Part A: Our Professional Program (2x2 Grid) */}
                        <div className="obsidian-scroll-reveal mx-auto max-w-2xl text-center">
                            <p className="text-xs font-semibold tracking-[0.2em] text-obsidian-orange-light uppercase">
                                Explore Programs
                            </p>
                            <h2 className="mt-2 font-display text-4xl font-bold tracking-wide text-balance text-obsidian-ink uppercase sm:text-5xl lg:text-6xl">
                                Our Professional Program
                            </h2>
                            <p className="mt-2.5 text-base leading-relaxed text-pretty text-obsidian-subtle sm:text-lg">
                                Focused training tracks built for real strength, conditioning, and year-round
                                consistency on the floor.
                            </p>
                        </div>

                        <ul role="list" className="mt-8 grid list-none grid-cols-1 gap-5 md:grid-cols-2 lg:mt-10">
                            {PROGRAMS.map((program) => (
                                <li key={program.id} className="obsidian-scroll-reveal">
                                    <TiltCard
                                        maxTilt={6}
                                        className="obsidian-program-card flex h-full flex-col rounded-3xl border border-white/15 bg-zinc-900/90 p-6 text-obsidian-ink sm:p-7"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="font-mono text-xs font-semibold tracking-[0.22em] text-obsidian-orange-light uppercase tabular-nums">
                                                {program.index}
                                            </span>
                                            <span aria-hidden="true" className="h-px flex-1 bg-white/10" />
                                        </div>

                                        <h3 className="mt-5 font-display text-3xl font-bold tracking-wide text-obsidian-ink uppercase">
                                            {program.title}
                                        </h3>

                                        <p className="mt-2.5 max-w-[46ch] text-sm leading-relaxed text-pretty text-obsidian-subtle sm:text-base">
                                            {program.description}
                                        </p>
                                    </TiltCard>
                                </li>
                            ))}
                        </ul>

                        {/* Part B: Comfortable Gym (Split Facility Showcase) */}
                        <div className="obsidian-scroll-reveal mt-20 grid grid-cols-1 gap-10 border-t border-obsidian-line pt-20 lg:mt-24 lg:grid-cols-12 lg:items-stretch lg:gap-12 lg:pt-24">
                            {/* Left Column: Synced Multi-Photo Equipment Frame + Bottom Progress Bar + Stat Cards */}
                            <div className="flex h-full flex-col justify-between gap-5 lg:col-span-5">
                                <div className="relative min-h-[22rem] flex-1 overflow-hidden rounded-3xl border border-white/15 bg-obsidian-card">
                                    <img
                                        key={`${activeFacility.id}-tall`}
                                        src={activeFacility.tallImageSrc}
                                        alt={activeFacility.tallImageAlt}
                                        width={1000}
                                        height={1333}
                                        loading="lazy"
                                        onError={(event) => {
                                            event.currentTarget.src = gymFloorPhoto;
                                        }}
                                        className="block aspect-[3/4] w-full object-cover grayscale contrast-125 brightness-80 lg:absolute lg:inset-0 lg:aspect-auto lg:h-full"
                                    />
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/75 via-obsidian/15 to-transparent"
                                    />
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/12"
                                    >
                                        <div
                                            ref={leftProgressRef}
                                            className="facility-progress-fill h-full w-full bg-obsidian-orange"
                                        />
                                    </div>
                                </div>

                                <dl className="grid shrink-0 grid-cols-2 gap-4">
                                    <div
                                        onPointerMove={handleSpotlightMove}
                                        onPointerLeave={handleSpotlightLeave}
                                        onPointerCancel={handleSpotlightLeave}
                                        className="obsidian-spotlight-banner rounded-2xl border border-white/15 bg-zinc-900/90 px-5 py-4 [--spotlight-size:220px]"
                                    >
                                        <dt className="text-sm font-medium text-obsidian-subtle">Certified Coaches</dt>
                                        <dd className="mt-1 font-display text-4xl font-bold tabular-nums text-obsidian-ink">
                                            6
                                        </dd>
                                    </div>
                                    <div
                                        onPointerMove={handleSpotlightMove}
                                        onPointerLeave={handleSpotlightLeave}
                                        onPointerCancel={handleSpotlightLeave}
                                        className="obsidian-spotlight-banner rounded-2xl border border-white/15 bg-zinc-900/90 px-5 py-4 [--spotlight-size:220px]"
                                    >
                                        <dt className="text-sm font-medium text-obsidian-subtle">Training Programs</dt>
                                        <dd className="mt-1 font-display text-4xl font-bold tabular-nums text-obsidian-ink">
                                            12
                                        </dd>
                                    </div>
                                </dl>
                            </div>

                            {/* Right Column: Comfortable Gym Heading, Controls & Synced Secondary Photo */}
                            <div className="flex h-full flex-col justify-between lg:col-span-7">
                                <div>
                                    <p className="text-xs font-semibold tracking-[0.2em] text-obsidian-orange-light uppercase">
                                        Facility Showcase
                                    </p>
                                    <h2 className="mt-2 font-display text-4xl font-bold tracking-wide text-balance text-obsidian-ink uppercase sm:text-5xl">
                                        Comfortable Gym
                                    </h2>
                                    <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-pretty text-obsidian-subtle">
                                        Every square foot of {brandName} is laid out for clean flow between racks,
                                        platforms, and conditioning lanes. The floor stays climate-controlled, brightly
                                        zoned, and orderly from first lift to closing bell.
                                    </p>

                                    <div className="mt-7 flex items-center gap-2.5">
                                        <button
                                            type="button"
                                            onClick={showPreviousFacility}
                                            aria-label="Previous facility highlight"
                                            className="inline-flex size-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-obsidian-ink transition-colors duration-200 hover:border-obsidian-orange/60 hover:bg-obsidian-orange hover:text-obsidian focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange motion-reduce:transition-none"
                                        >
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
                                                <path d="M19 12H5" />
                                                <path d="m12 19-7-7 7-7" />
                                            </svg>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={showNextFacility}
                                            aria-label="Next facility highlight"
                                            className="inline-flex size-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-obsidian-ink transition-colors duration-200 hover:border-obsidian-orange/60 hover:bg-obsidian-orange hover:text-obsidian focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange motion-reduce:transition-none"
                                        >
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
                                                <path d="M5 12h14" />
                                                <path d="m12 5 7 7-7 7" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>

                                <figure className="mt-6 overflow-hidden rounded-3xl border border-white/15 bg-obsidian-card">
                                    <div className="relative overflow-hidden">
                                        <img
                                            key={`${activeFacility.id}-wide`}
                                            src={activeFacility.wideImageSrc}
                                            alt={activeFacility.wideImageAlt}
                                            width={1200}
                                            height={750}
                                            loading="lazy"
                                            onError={(event) => {
                                                event.currentTarget.src = gymFloorPhoto;
                                            }}
                                            className={`block aspect-[16/10] w-full object-cover ${
                                                activeFacility.wideMonochrome
                                                    ? 'grayscale contrast-115 brightness-85'
                                                    : 'contrast-105 brightness-95'
                                            }`}
                                        />
                                        <div
                                            aria-hidden="true"
                                            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-obsidian-card via-obsidian-card/60 to-transparent"
                                        />
                                        <div
                                            aria-hidden="true"
                                            className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/12"
                                        >
                                            <div
                                                ref={rightProgressRef}
                                                className="facility-progress-fill h-full w-full bg-obsidian-orange"
                                            />
                                        </div>
                                    </div>
                                    <figcaption aria-live="polite" className="px-6 py-5 sm:px-7">
                                        <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-sans text-xs font-semibold tracking-[0.14em] uppercase">
                                            <span className="text-zinc-400 tabular-nums">{activeFacility.index}</span>
                                            <span aria-hidden="true" className="h-3 w-px bg-white/15" />
                                            <span className="text-obsidian-orange-light">{activeFacility.zone}</span>
                                        </p>
                                        <h3 className="mt-3 font-display text-2xl font-bold tracking-wide text-obsidian-ink uppercase sm:text-3xl">
                                            {activeFacility.title}
                                        </h3>
                                        <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-pretty text-obsidian-subtle">
                                            {activeFacility.caption}
                                        </p>
                                    </figcaption>
                                </figure>
                            </div>
                        </div>

                        {/* Elevated App Teaser Banner */}
                        <div
                            onPointerMove={handleSpotlightMove}
                            onPointerLeave={handleSpotlightLeave}
                            onPointerCancel={handleSpotlightLeave}
                            className="obsidian-spotlight-banner obsidian-scroll-reveal mt-16 flex flex-col gap-6 rounded-3xl border border-white/15 bg-zinc-900/90 px-6 py-7 sm:px-10 sm:py-8 lg:mt-20 lg:flex-row lg:items-center lg:justify-between"
                        >
                            <div className="min-w-0 max-w-xl">
                                <p className="font-display text-2xl font-bold tracking-wide text-obsidian-ink uppercase sm:text-3xl">
                                    Ready To Step On The Floor?
                                </p>
                                <p className="mt-1.5 text-sm leading-relaxed text-pretty text-obsidian-subtle sm:text-base">
                                    {catalogSummary}
                                </p>
                            </div>

                            <div className="flex shrink-0 flex-row flex-wrap items-center gap-3">
                                <MagneticButton>
                                    <Link
                                        href="/packages"
                                        className="inline-flex min-h-11 items-center justify-center rounded-full bg-obsidian-orange px-5 py-2.5 font-sans text-sm font-semibold tracking-wide whitespace-nowrap text-obsidian transition-[background-color,box-shadow] duration-200 hover:bg-obsidian-orange-light hover:shadow-[0_0_20px_rgba(249,115,22,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
                                    >
                                        View Memberships &amp; Coaching
                                    </Link>
                                </MagneticButton>
                                <MagneticButton>
                                    <Link
                                        href="/store"
                                        className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 font-sans text-sm font-semibold tracking-wide whitespace-nowrap text-obsidian-ink transition-colors duration-200 hover:border-white/35 hover:bg-white/12 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange motion-reduce:transition-none"
                                    >
                                        Browse Merch &amp; Supplements
                                    </Link>
                                </MagneticButton>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section: About Us (#about-us) */}
                <section
                    id="about-us"
                    tabIndex={-1}
                    className="scroll-mt-[4.5rem] border-b border-obsidian-line bg-obsidian-surface focus:outline-none"
                >
                    <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
                        <div className="obsidian-scroll-reveal grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
                            <div className="lg:col-span-6">
                                <p className="font-sans text-xs font-semibold tracking-[0.2em] text-obsidian-orange-light uppercase">
                                    About Us
                                </p>
                                <h2 className="mt-2 font-display text-4xl leading-[0.98] font-bold tracking-wide text-balance text-obsidian-ink uppercase sm:text-5xl lg:text-6xl">
                                    A Community-First Strength Studio Built For Everyday Lifters
                                </h2>
                            </div>
                            <div className="lg:col-span-6 lg:pb-1">
                                <p className="max-w-[54ch] border-l-2 border-obsidian-orange/45 pl-5 text-base leading-relaxed text-pretty text-obsidian-subtle sm:text-[1.05rem]">
                                    {brandName} keeps things simple: serious gym equipment, hands-on coaches, and honest
                                    pricing. With clear membership plans, daily QR check-in at the door, and front-desk
                                    pickup for merch and supplements, everything stays focused on your workout.
                                </p>
                            </div>
                        </div>

                        <ul role="list" className="mt-12 grid list-none grid-cols-1 gap-5 md:grid-cols-3">
                            {ORGANIZATION_PILLARS.map((pillar) => (
                                <li key={pillar.index} className="obsidian-scroll-reveal">
                                    <TiltCard
                                        maxTilt={6}
                                        className="obsidian-program-card flex h-full flex-col rounded-3xl border border-white/15 bg-zinc-900/90 p-6 sm:p-7"
                                    >
                                        <p className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-sans text-xs font-semibold tracking-[0.14em] uppercase">
                                            <span className="text-zinc-400 tabular-nums">{pillar.index}</span>
                                            <span aria-hidden="true" className="h-3 w-px bg-white/15" />
                                            <span className="text-obsidian-orange-light">Pillar</span>
                                        </p>
                                        <h3 className="mt-5 font-display text-2xl font-bold tracking-wide text-obsidian-ink uppercase sm:text-3xl">
                                            {pillar.title}
                                        </h3>
                                        <p className="mt-2.5 text-sm leading-relaxed text-pretty text-obsidian-subtle sm:text-base">
                                            {pillar.description}
                                        </p>
                                    </TiltCard>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            </main>

            {/* Obsidian Footer */}
            <footer className="bg-obsidian text-obsidian-ink">
                <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-14 lg:px-10">
                    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
                        <div className="lg:col-span-4">
                            <Link
                                href="/"
                                className="inline-flex min-h-11 items-center gap-2.5 rounded-full pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                            >
                                <GymBrandMark />
                                <span className="font-display text-2xl font-bold tracking-wider uppercase">
                                    {brandName}
                                </span>
                            </Link>
                            <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-pretty text-obsidian-muted">
                                Strength floor memberships, 1-on-1 coaching, daily QR attendance check-in, and
                                front-desk merch and supplement pickup.
                            </p>
                        </div>

                        <div className="lg:col-span-4">
                            <h2 className="font-sans text-xs font-semibold tracking-[0.2em] text-obsidian-orange-light uppercase">
                                Studio Contacts
                            </h2>
                            <dl className="mt-4 flex flex-col gap-3 text-sm">
                                <div>
                                    <dt className="text-xs font-semibold tracking-wider text-obsidian-muted uppercase">
                                        Hours
                                    </dt>
                                    <dd className="mt-0.5 text-obsidian-subtle">
                                        Mon to Fri: 5:00 AM to 10:00 PM · Sat to Sun: 7:00 AM to 8:00 PM
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs font-semibold tracking-wider text-obsidian-muted uppercase">
                                        Location
                                    </dt>
                                    <dd className="mt-0.5 text-obsidian-subtle">
                                        {brandName} Strength Floor, Front Desk Reception
                                    </dd>
                                </div>
                                <div className="flex flex-wrap gap-x-6 gap-y-2">
                                    <div>
                                        <dt className="text-xs font-semibold tracking-wider text-obsidian-muted uppercase">
                                            Email
                                        </dt>
                                        <dd className="mt-0.5">
                                            <a
                                                href="mailto:staff@gymbro.test"
                                                className="text-obsidian-ink underline decoration-white/25 underline-offset-4 transition-colors duration-150 hover:text-obsidian-orange-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                                            >
                                                staff@gymbro.test
                                            </a>
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs font-semibold tracking-wider text-obsidian-muted uppercase">
                                            Phone
                                        </dt>
                                        <dd className="mt-0.5">
                                            <a
                                                href="tel:+15550192840"
                                                className="text-obsidian-ink underline decoration-white/25 underline-offset-4 transition-colors duration-150 hover:text-obsidian-orange-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                                            >
                                                (555) 019-2840
                                            </a>
                                        </dd>
                                    </div>
                                </div>
                            </dl>
                        </div>

                        <nav aria-label="Footer" className="lg:col-span-4">
                            <h2 className="font-sans text-xs font-semibold tracking-[0.2em] text-obsidian-orange-light uppercase">
                                Quick Links
                            </h2>
                            <ul role="list" className="mt-4 grid list-none grid-cols-2 gap-x-8 gap-y-2.5 text-sm">
                                <li>
                                    <a
                                        href="#explore"
                                        onClick={(event) => handleSectionClick(event, 'explore')}
                                        className="inline-flex min-h-10 items-center text-obsidian-subtle transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                                    >
                                        Explore
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="#about-us"
                                        onClick={(event) => handleSectionClick(event, 'about-us')}
                                        className="inline-flex min-h-10 items-center text-obsidian-subtle transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                                    >
                                        About Us
                                    </a>
                                </li>
                                <li>
                                    <Link
                                        href="/packages"
                                        className="inline-flex min-h-10 items-center text-obsidian-subtle transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                                    >
                                        Memberships &amp; Coaching
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/store"
                                        className="inline-flex min-h-10 items-center text-obsidian-subtle transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                                    >
                                        Storefront
                                    </Link>
                                </li>
                                {user ? (
                                    <li>
                                        <Link
                                            href={dashboardHref}
                                            className="inline-flex min-h-10 items-center font-semibold text-obsidian-orange-light transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                                        >
                                            {dashboardLabel}
                                        </Link>
                                    </li>
                                ) : (
                                    <>
                                        <li>
                                            <Link
                                                href="/login"
                                                className="inline-flex min-h-10 items-center text-obsidian-subtle transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                                            >
                                                Log in
                                            </Link>
                                        </li>
                                        <li>
                                            <Link
                                                href="/register"
                                                className="inline-flex min-h-10 items-center font-semibold text-obsidian-orange-light transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                                            >
                                                Join today
                                            </Link>
                                        </li>
                                    </>
                                )}
                            </ul>
                        </nav>
                    </div>
                </div>
            </footer>
        </div>
    );
}

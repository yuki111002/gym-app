import { Form, Link } from '@inertiajs/react';

import MagneticButton from '@/components/MagneticButton';
import { handleSpotlightLeave, handleSpotlightMove } from '@/components/spotlight';
import DashboardLayout from '@/layouts/DashboardLayout';
import { memberNavItems } from '@/pages/Dashboard/Member';
import { type MemberSubscriptionSummary, type ServicePackageItem, formatDate, formatPrice } from '@/types/auth';

interface PackagesIndexProps {
    packages: ServicePackageItem[];
    subscription: MemberSubscriptionSummary | null;
}

interface PackageDetails {
    highlightBadge: string;
    featured?: boolean;
    unitValue: string;
    subtitle: string;
    perks: readonly string[];
}

const PACKAGE_DETAILS: Record<string, PackageDetails> = {
    '1-on-1 Coaching Package': {
        highlightBadge: 'Coach Led',
        unitValue: '$37.25 / session',
        subtitle: 'Structured progression, custom programming & form mastery',
        perks: [
            '4x private 60-minute 1-on-1 coaching sessions (weekly)',
            'Custom strength/hypertrophy program & macro targets',
            'Full 30-day access to strength floor, free weights & cardio zone',
            'Bi-weekly body composition & progress check-ins',
            'Direct coach form feedback & workout log reviews',
        ],
    },
    'Monthly Gym Membership': {
        highlightBadge: 'Flexible',
        unitValue: '$1.63 / day',
        subtitle: 'Full floor access with zero long-term lock-in',
        perks: [
            'Unlimited 30-day access to strength floor, racks & cardio zone',
            'Daily rotating QR attendance check-in pass',
            'Locker room, shower & changing area access',
            'Member access to front-desk merch & supplement pickup',
            'Flexible renewal — upgrade or pause anytime',
        ],
    },
    '3-Month Membership': {
        highlightBadge: 'Best Value · Save $18',
        featured: true,
        unitValue: '$43.00 / mo',
        subtitle: '90-day consistency block at our lowest monthly rate',
        perks: [
            'Full unlimited gym floor & equipment access for 90 days',
            'Save $18 compared to three separate monthly plans',
            '1x complimentary initial fitness & movement assessment',
            'Daily rotating QR attendance check-in pass',
            '1x complimentary guest day pass per month',
        ],
    },
};

const ACTIVATION_STEPS = [
    {
        step: '01',
        title: 'Request Plan',
        description: 'Choose your membership or coaching block below to reserve your slot.',
    },
    {
        step: '02',
        title: 'Pay at Front Desk',
        description: 'Settle your balance in person at reception — no online card needed.',
    },
    {
        step: '03',
        title: 'Instant Activation & QR Access',
        description: 'Staff activates your pass on the spot so daily QR check-in unlocks immediately.',
    },
] as const;

export default function PackagesIndex({ packages, subscription }: PackagesIndexProps) {
    return (
        <DashboardLayout
            title="Packages & Coaching"
            homeHref="/dashboard"
            navItems={memberNavItems}
            activeSection="packages"
        >
            <section className="obsidian-portal-card rounded-2xl border border-white/15 bg-zinc-900/90 p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-obsidian-orange-light uppercase">
                            Memberships &amp; 1-on-1 Coaching
                        </p>
                        <h2 className="mt-1 font-display text-3xl font-bold tracking-wide text-obsidian-ink uppercase">
                            Choose Your Training Plan
                        </h2>
                        <p className="mt-1 text-sm text-obsidian-muted">
                            Pick a plan below to send a request for front-desk approval.
                        </p>
                    </div>
                    <Link
                        href="/dashboard"
                        prefetch
                        cacheFor="30s"
                        className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-zinc-200 transition-colors duration-150 hover:border-white/20 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange motion-reduce:transition-none"
                    >
                        Back to Overview
                    </Link>
                </div>

                {subscription && (
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-950/75 px-4 py-3 text-sm">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-obsidian-muted">Latest plan:</span>
                            <span className="font-semibold text-white">{subscription.package_name}</span>
                            <span className="rounded-full border border-obsidian-orange/35 bg-obsidian-orange/15 px-2.5 py-0.5 text-xs font-semibold tracking-wide text-obsidian-orange-light uppercase">
                                {subscription.status}
                            </span>
                        </div>
                        {subscription.ends_at && (
                            <span className="text-xs text-obsidian-muted">
                                Valid through {formatDate(subscription.ends_at)}
                            </span>
                        )}
                    </div>
                )}
            </section>

            {packages.length === 0 ? (
                <section className="obsidian-portal-card mt-6 rounded-2xl border border-dashed border-white/15 bg-zinc-900/80 p-10 text-center">
                    <p className="font-display text-2xl font-bold tracking-wide text-obsidian-ink uppercase">
                        No Active Packages Available
                    </p>
                    <p className="mt-2 text-sm text-obsidian-muted">
                        Check back soon or contact front-desk personnel for current membership rates.
                    </p>
                </section>
            ) : (
                <section
                    aria-label="Available service packages"
                    className="mt-6 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3"
                >
                    {packages.map((pkg) => {
                        const isCoaching = pkg.package_type === 'coaching';
                        const details = PACKAGE_DETAILS[pkg.name];
                        const isFeatured = Boolean(details?.featured);

                        return (
                            <article
                                key={pkg.id}
                                onPointerMove={handleSpotlightMove}
                                onPointerLeave={handleSpotlightLeave}
                                onPointerCancel={handleSpotlightLeave}
                                className={`obsidian-spotlight-banner flex h-full flex-col justify-between rounded-2xl border bg-zinc-900/90 p-6 ${
                                    isFeatured
                                        ? 'border-obsidian-orange/50 ring-1 ring-obsidian-orange/25 shadow-lg shadow-obsidian-orange/10'
                                        : 'border-white/15'
                                }`}
                            >
                                <div className="flex flex-col">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ${
                                                    isCoaching
                                                        ? 'bg-gym-accent/15 text-gym-accent ring-1 ring-gym-accent/35'
                                                        : 'bg-obsidian-orange/15 text-obsidian-orange-light ring-1 ring-obsidian-orange/35'
                                                }`}
                                            >
                                                {pkg.package_type}
                                            </span>
                                            {details?.highlightBadge && (
                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide uppercase ${
                                                        isFeatured
                                                            ? 'bg-obsidian-orange text-obsidian'
                                                            : 'border border-white/15 bg-white/[0.06] text-zinc-200'
                                                    }`}
                                                >
                                                    {details.highlightBadge}
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-xs font-semibold tracking-wide text-obsidian-muted uppercase tabular-nums">
                                            {pkg.duration_days} Days
                                        </span>
                                    </div>

                                    <h3 className="mt-4 font-display text-3xl font-bold tracking-wide text-obsidian-ink uppercase">
                                        {pkg.name}
                                    </h3>

                                    <p className="mt-1.5 text-sm leading-relaxed text-obsidian-muted">
                                        {details?.subtitle ??
                                            pkg.description ??
                                            'Standard access package activated upon front-desk confirmation.'}
                                    </p>

                                    <div className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 border-b border-white/10 pb-4">
                                        <p className="font-display text-4xl font-bold tabular-nums text-obsidian-orange-light">
                                            {formatPrice(pkg.price_cents)}
                                        </p>
                                        <span className="text-xs font-semibold tracking-wide text-obsidian-muted uppercase tabular-nums">
                                            / {pkg.duration_days} days
                                        </span>
                                        {details?.unitValue && (
                                            <span className="ml-auto rounded-lg border border-white/10 bg-zinc-950/80 px-2.5 py-1 text-xs font-semibold tabular-nums text-obsidian-subtle">
                                                {details.unitValue}
                                            </span>
                                        )}
                                    </div>

                                    {details ? (
                                        <ul className="mt-4 flex flex-col gap-2.5 text-sm text-obsidian-subtle">
                                            {details.perks.map((perk) => (
                                                <li key={perk} className="flex items-start gap-2.5">
                                                    <svg
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="2.5"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        className={`mt-0.5 size-4 shrink-0 ${
                                                            isCoaching
                                                                ? 'text-gym-accent'
                                                                : 'text-obsidian-orange-light'
                                                        }`}
                                                        aria-hidden="true"
                                                    >
                                                        <path d="M20 6 9 17l-5-5" />
                                                    </svg>
                                                    <span className="leading-snug">{perk}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="mt-4 text-sm leading-relaxed text-obsidian-subtle">
                                            {pkg.description ??
                                                'Standard access package activated upon front-desk confirmation.'}
                                        </p>
                                    )}
                                </div>

                                <Form action="/subscriptions" method="post" className="mt-auto pt-6">
                                    {({ errors, processing }) => (
                                        <>
                                            <input type="hidden" name="service_package_id" value={pkg.id} />
                                            {errors.service_package_id && (
                                                <p role="alert" className="mb-3 text-sm text-gym-danger">
                                                    {errors.service_package_id}
                                                </p>
                                            )}
                                            <MagneticButton className="w-full" maxOffset={4}>
                                                <button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="min-h-11 w-full cursor-pointer rounded-xl bg-obsidian-orange px-4 py-2.5 text-sm font-bold tracking-wide text-obsidian shadow-lg shadow-obsidian-orange/25 transition-[background-color,box-shadow] duration-200 hover:bg-obsidian-orange-light hover:shadow-[0_0_22px_rgba(249,115,22,0.4)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                                                >
                                                    {processing ? 'Submitting request...' : 'Select Plan'}
                                                </button>
                                            </MagneticButton>
                                        </>
                                    )}
                                </Form>
                            </article>
                        );
                    })}
                </section>
            )}

            <section
                aria-label="How activation works"
                className="obsidian-portal-card mt-6 rounded-2xl border border-white/12 bg-zinc-900/80 p-6"
            >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-obsidian-orange-light uppercase">
                            How Activation Works
                        </p>
                        <h3 className="mt-1 font-display text-2xl font-bold tracking-wide text-obsidian-ink uppercase">
                            From Request to Floor Access in 3 Steps
                        </h3>
                    </div>
                    <p className="text-xs font-medium text-obsidian-muted">
                        Front Desk Hours: Mon–Fri 5:00 AM–10:00 PM · Sat–Sun 7:00 AM–8:00 PM
                    </p>
                </div>

                <ol className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                    {ACTIVATION_STEPS.map((item) => (
                        <li
                            key={item.step}
                            className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-zinc-950/75 p-4"
                        >
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-obsidian-orange/35 bg-obsidian-orange/15 font-mono text-xs font-bold tabular-nums text-obsidian-orange-light">
                                {item.step}
                            </span>
                            <div className="min-w-0">
                                <p className="font-display text-lg font-bold tracking-wide text-white uppercase">
                                    {item.title}
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-obsidian-muted">{item.description}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>
        </DashboardLayout>
    );
}

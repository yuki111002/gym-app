import { Form, Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import DashboardLayout from '@/layouts/DashboardLayout';
import { formatPhp } from '@/lib/currency';
import { memberNavItems } from '@/pages/Dashboard/Member';
import { type MemberSubscriptionSummary, type ServicePackageItem, formatDate } from '@/types/auth';

interface PackagesIndexProps {
    packages: ServicePackageItem[];
    subscription: MemberSubscriptionSummary | null;
}

interface PackageMeta {
    tag: string;
    featured?: boolean;
    unitValue: string;
    subtitle: string;
    perks: readonly string[];
}

const PACKAGE_META: Record<string, PackageMeta> = {
    '1-on-1 Coaching Package': {
        tag: '4 weekly sessions',
        unitValue: '₱1,125.00 / session',
        subtitle: 'Structured progression, custom programming, and form mastery',
        perks: [
            '4x private 60-minute 1-on-1 coaching sessions (weekly)',
            'Custom strength/hypertrophy program & macro targets',
            'Full 30-day access to strength floor, free weights & cardio zone',
            'Bi-weekly body composition & progress check-ins',
            'Direct coach form feedback & workout log reviews',
        ],
    },
    'Monthly Gym Membership': {
        tag: 'Flexible',
        unitValue: '₱50.00 / day',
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
        tag: 'Save ₱600',
        featured: true,
        unitValue: '₱1,300.00 / mo',
        subtitle: '90-day consistency block at our lowest monthly rate',
        perks: [
            'Full unlimited gym floor & equipment access for 90 days',
            'Save ₱600 compared to three separate monthly plans',
            '1x complimentary initial fitness & movement assessment',
            'Daily rotating QR attendance check-in pass',
            '1x complimentary guest day pass per month',
        ],
    },
};

const ACTIVATION_STEPS = [
    {
        step: '01',
        title: 'Request plan',
        description: 'Select your membership or coaching block to hold your request.',
    },
    {
        step: '02',
        title: 'Pay at front desk',
        description: 'Settle in person at reception — no online card required.',
    },
    {
        step: '03',
        title: 'Instant QR activation',
        description: 'Staff activates your pass on the spot for daily check-in.',
    },
] as const;

function getSubscriptionStatusMeta(status: MemberSubscriptionSummary['status']): {
    label: string;
    dotClass: string;
    textClass: string;
} {
    if (status === 'active') {
        return { label: 'Active pass', dotClass: 'bg-[#4cc38a]', textClass: 'text-[#4cc38a]' };
    }
    if (status === 'pending') {
        return { label: 'Pending front-desk approval', dotClass: 'bg-[#e5a93c]', textClass: 'text-[#e5a93c]' };
    }
    return { label: 'Expired', dotClass: 'bg-[#e5484d]', textClass: 'text-[#e5484d]' };
}

export default function PackagesIndex({ packages, subscription }: PackagesIndexProps) {
    const [confirmingCancel, setConfirmingCancel] = useState(false);
    const detailsDialogRef = useRef<HTMLDialogElement>(null);

    // Progressive fallback for Safari (which lacks <dialog closedby="any">): light-dismiss only when press & release occur outside bounds.
    useEffect(() => {
        const dialog = detailsDialogRef.current;
        if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

        let pressedOutside = false;

        function isOutside(event: PointerEvent, el: HTMLDialogElement): boolean {
            const rect = el.getBoundingClientRect();
            return (
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom
            );
        }

        function handlePointerDown(event: PointerEvent) {
            if (!dialog) return;
            pressedOutside = isOutside(event, dialog);
        }

        function handlePointerUp(event: PointerEvent) {
            if (!dialog) return;
            if (pressedOutside && isOutside(event, dialog)) {
                dialog.close();
            }
            pressedOutside = false;
        }

        dialog.addEventListener('pointerdown', handlePointerDown);
        dialog.addEventListener('pointerup', handlePointerUp);

        return () => {
            dialog.removeEventListener('pointerdown', handlePointerDown);
            dialog.removeEventListener('pointerup', handlePointerUp);
        };
    }, [subscription?.id]);

    function openDetailsModal() {
        const dialog = detailsDialogRef.current;
        if (dialog && !dialog.open) {
            dialog.showModal();
        }
    }

    const statusMeta = subscription ? getSubscriptionStatusMeta(subscription.status) : null;
    const activeStepIndex = subscription?.status === 'active' ? 2 : subscription?.status === 'pending' ? 1 : 0;

    return (
        <DashboardLayout
            title="Packages & Coaching"
            homeHref="/dashboard"
            navItems={memberNavItems}
            activeSection="packages"
        >
            <div className="space-y-6">
                {/* Page Header Bar */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-medium tracking-[-0.01em] text-[#ededed]">
                            Memberships &amp; 1-on-1 coaching
                        </h2>
                        <p className="mt-1 text-sm text-[#a1a1a6]">
                            Request a plan online and settle in Philippine Pesos at reception to activate floor access
                        </p>
                    </div>
                    <Link
                        href="/dashboard"
                        prefetch
                        cacheFor="30s"
                        className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-[#ededed]/[0.08] bg-[#19191b] px-3.5 text-sm font-medium text-[#a1a1a6] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#ededed]/[0.16] hover:bg-[#232325] hover:text-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                    >
                        Back to overview
                    </Link>
                </div>

                {/* Structured Current / Pending Subscription Status Panel */}
                {subscription && statusMeta && (
                    <section
                        aria-label="Current plan status"
                        className="relative rounded-xl border border-[#ededed]/[0.08] bg-[#19191b] p-6"
                    >
                        <span aria-hidden="true" className="absolute inset-y-6 left-0 w-0.5 rounded-r bg-[#f97316]" />

                        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-3">
                                    <span
                                        className={`inline-flex items-center gap-2 text-xs font-medium ${statusMeta.textClass}`}
                                    >
                                        <span
                                            aria-hidden="true"
                                            className={`size-1.5 rounded-full ${statusMeta.dotClass}`}
                                        />
                                        <span>{statusMeta.label}</span>
                                    </span>
                                    {subscription.requested_at && (
                                        <span className="font-mono text-xs tabular-nums text-[#85858b]">
                                            Requested {formatDate(subscription.requested_at)}
                                        </span>
                                    )}
                                </div>

                                <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                                    <h3 className="text-xl font-medium tracking-[-0.01em] text-[#ededed]">
                                        {subscription.package.name}
                                    </h3>
                                    <span className="font-mono text-lg font-medium tabular-nums text-[#ededed]">
                                        {formatPhp(subscription.package.price_cents)}
                                    </span>
                                    <span className="font-mono text-xs tabular-nums text-[#85858b]">
                                        {subscription.package.duration_days} days ·{' '}
                                        {subscription.package.type === 'coaching' ? 'Coaching' : 'Membership'}
                                    </span>
                                </div>

                                {/* Compact approval progress strip */}
                                <ol className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                                    {[
                                        { label: 'Plan requested', detail: formatDate(subscription.requested_at) },
                                        {
                                            label: 'Front-desk payment',
                                            detail:
                                                subscription.status === 'active'
                                                    ? 'Confirmed'
                                                    : `${formatPhp(subscription.package.price_cents)} due at desk`,
                                        },
                                        {
                                            label: 'Active QR access',
                                            detail: subscription.expires_at
                                                ? `Through ${formatDate(subscription.expires_at)}`
                                                : 'Unlocks upon payment',
                                        },
                                    ].map((step, index) => {
                                        const isDone = index < activeStepIndex || subscription.status === 'active';
                                        const isCurrent =
                                            index === activeStepIndex && subscription.status === 'pending';
                                        return (
                                            <li
                                                key={step.label}
                                                className={`rounded-lg border px-3 py-2.5 ${
                                                    isCurrent
                                                        ? 'border-[#ededed]/[0.14] bg-[#232325]'
                                                        : 'border-[#ededed]/[0.06] bg-[#141415]'
                                                }`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`font-mono text-[11px] font-medium tabular-nums ${
                                                            isDone
                                                                ? 'text-[#4cc38a]'
                                                                : isCurrent
                                                                  ? 'text-[#f97316]'
                                                                  : 'text-[#85858b]'
                                                        }`}
                                                    >
                                                        0{index + 1}
                                                    </span>
                                                    <span className="text-xs font-medium text-[#ededed]">
                                                        {step.label}
                                                    </span>
                                                </div>
                                                <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#85858b]">
                                                    {step.detail}
                                                </p>
                                            </li>
                                        );
                                    })}
                                </ol>
                            </div>

                            {/* Actions: View details + Inline-confirmed Cancel request */}
                            <div className="flex shrink-0 flex-wrap items-center gap-2 lg:flex-col lg:items-end">
                                <button
                                    type="button"
                                    onClick={openDetailsModal}
                                    className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-[#ededed]/[0.1] bg-[#232325] px-3.5 text-sm font-medium text-[#ededed] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#ededed]/[0.2] hover:bg-[#2c2c2f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                                >
                                    View details
                                </button>

                                {subscription.can_cancel && !confirmingCancel && (
                                    <button
                                        type="button"
                                        onClick={() => setConfirmingCancel(true)}
                                        className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-[#ededed]/[0.08] bg-transparent px-3.5 text-sm font-medium text-[#a1a1a6] transition-colors duration-150 hover:border-[#e5484d]/40 hover:text-[#e5484d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                                    >
                                        Cancel request
                                    </button>
                                )}

                                {subscription.can_cancel && confirmingCancel && (
                                    <div className="flex items-center gap-2 rounded-lg border border-[#e5484d]/30 bg-[#141415] p-1">
                                        <Form
                                            action={`/subscriptions/${subscription.id}`}
                                            method="delete"
                                            onSuccess={() => setConfirmingCancel(false)}
                                        >
                                            {({ processing }) => (
                                                <button
                                                    type="submit"
                                                    disabled={processing}
                                                    className="inline-flex h-8 cursor-pointer items-center justify-center rounded-md bg-[#e5484d] px-3 text-xs font-medium text-white transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed] disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {processing ? 'Cancelling' : 'Confirm cancel'}
                                                </button>
                                            )}
                                        </Form>
                                        <button
                                            type="button"
                                            onClick={() => setConfirmingCancel(false)}
                                            className="inline-flex h-8 cursor-pointer items-center justify-center rounded-md px-2.5 text-xs font-medium text-[#a1a1a6] transition-colors duration-150 hover:text-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                                        >
                                            Keep
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                )}

                {/* 3-Column Equal-Height Plans Grid */}
                {packages.length === 0 ? (
                    <section className="rounded-xl border border-dashed border-[#ededed]/[0.1] bg-[#19191b] p-10 text-center">
                        <p className="text-base font-medium text-[#ededed]">No active packages available</p>
                        <p className="mt-1 text-sm text-[#85858b]">
                            Check back soon or ask front-desk reception for current rates
                        </p>
                    </section>
                ) : (
                    <section
                        aria-label="Available service packages"
                        className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3"
                    >
                        {packages.map((pkg) => {
                            const meta = PACKAGE_META[pkg.name];
                            const isFeatured = Boolean(meta?.featured);
                            const perks = pkg.perks && pkg.perks.length > 0 ? pkg.perks : (meta?.perks ?? []);

                            return (
                                <article
                                    key={pkg.id}
                                    className={`relative flex h-full flex-col justify-between rounded-xl border bg-[#19191b] p-6 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#ededed]/[0.16] ${
                                        isFeatured ? 'border-[#ededed]/[0.14]' : 'border-[#ededed]/[0.08]'
                                    }`}
                                >
                                    {isFeatured && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute inset-y-6 left-0 w-0.5 rounded-r bg-[#f97316]"
                                        />
                                    )}

                                    <div className="flex flex-col">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-medium text-[#a1a1a6]">
                                                {pkg.package_type === 'coaching' ? 'Coaching' : 'Membership'}
                                            </span>
                                            <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                                                {meta?.tag && (
                                                    <span
                                                        className={
                                                            isFeatured ? 'font-medium text-[#f97316]' : 'text-[#85858b]'
                                                        }
                                                    >
                                                        {meta.tag}
                                                    </span>
                                                )}
                                                <span className="text-[#85858b]">·</span>
                                                <span className="text-[#85858b]">{pkg.duration_days}d</span>
                                            </div>
                                        </div>

                                        <h3 className="mt-3 text-xl font-medium tracking-[-0.01em] text-[#ededed]">
                                            {pkg.name}
                                        </h3>

                                        <p className="mt-1.5 text-sm leading-relaxed text-[#a1a1a6]">
                                            {meta?.subtitle ??
                                                pkg.description ??
                                                'Standard access package activated upon front-desk confirmation'}
                                        </p>

                                        <div className="mt-5 flex items-baseline justify-between gap-2 border-y border-[#ededed]/[0.08] py-4">
                                            <div className="flex items-baseline gap-1.5">
                                                <span className="font-mono text-3xl font-medium tracking-[-0.02em] tabular-nums text-[#ededed]">
                                                    {formatPhp(pkg.price_cents)}
                                                </span>
                                                <span className="font-mono text-xs tabular-nums text-[#85858b]">
                                                    / {pkg.duration_days}d
                                                </span>
                                            </div>
                                            {meta?.unitValue && (
                                                <span className="font-mono text-xs tabular-nums text-[#85858b]">
                                                    {meta.unitValue}
                                                </span>
                                            )}
                                        </div>

                                        {perks.length > 0 && (
                                            <ul className="mt-5 flex flex-col gap-2.5 text-sm text-[#a1a1a6]">
                                                {perks.map((perk) => (
                                                    <li key={perk} className="flex items-start gap-2.5">
                                                        <svg
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="1.5"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            className={`mt-0.5 size-4 shrink-0 ${
                                                                isFeatured ? 'text-[#f97316]' : 'text-[#85858b]'
                                                            }`}
                                                            aria-hidden="true"
                                                        >
                                                            <path d="M20 6 9 17l-5-5" />
                                                        </svg>
                                                        <span className="leading-snug">{perk}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>

                                    <Form action="/subscriptions" method="post" className="mt-auto pt-6">
                                        {({ errors, processing }) => (
                                            <>
                                                <input type="hidden" name="service_package_id" value={pkg.id} />
                                                {errors.service_package_id && (
                                                    <p role="alert" className="mb-3 text-sm text-[#e5484d]">
                                                        {errors.service_package_id}
                                                    </p>
                                                )}
                                                <button
                                                    type="submit"
                                                    disabled={processing}
                                                    className={`flex h-10 w-full cursor-pointer items-center justify-center rounded-lg px-4 text-sm font-medium transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none ${
                                                        isFeatured
                                                            ? 'bg-[#f97316] text-[#0f0f10] hover:bg-[#fb923c]'
                                                            : 'bg-[#ededed] text-[#0f0f10] hover:bg-white'
                                                    }`}
                                                >
                                                    {processing ? 'Submitting request' : 'Select plan'}
                                                </button>
                                            </>
                                        )}
                                    </Form>
                                </article>
                            );
                        })}
                    </section>
                )}

                {/* Compact How Activation Works Row */}
                <section
                    aria-label="How activation works"
                    className="rounded-xl border border-[#ededed]/[0.08] bg-[#19191b] p-6"
                >
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                        <h3 className="text-base font-medium text-[#ededed]">How activation works</h3>
                        <p className="font-mono text-xs text-[#85858b]">
                            Reception: Mon–Fri 5:00 AM–10:00 PM · Sat–Sun 7:00 AM–8:00 PM
                        </p>
                    </div>

                    <ol className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                        {ACTIVATION_STEPS.map((item) => (
                            <li
                                key={item.step}
                                className="flex items-start gap-3 rounded-lg border border-[#ededed]/[0.06] bg-[#141415] p-4"
                            >
                                <span className="font-mono text-xs font-medium tabular-nums text-[#f97316]">
                                    {item.step}
                                </span>
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-[#ededed]">{item.title}</p>
                                    <p className="mt-1 text-xs leading-relaxed text-[#85858b]">{item.description}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>
            </div>

            {/* Native accessible View Details modal dialog (modern-web-guidance: dialog) */}
            {subscription && statusMeta && (
                <dialog
                    ref={detailsDialogRef}
                    id="subscription-details-dialog"
                    aria-labelledby="subscription-details-title"
                    {...({ closedby: 'any' } as Record<string, string>)}
                    className="portal-dialog"
                >
                    <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-xl border border-[#ededed]/[0.12] bg-[#19191b] p-6 text-[#ededed]">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <span
                                    className={`inline-flex items-center gap-2 text-xs font-medium ${statusMeta.textClass}`}
                                >
                                    <span
                                        aria-hidden="true"
                                        className={`size-1.5 rounded-full ${statusMeta.dotClass}`}
                                    />
                                    <span>{statusMeta.label}</span>
                                </span>
                                <h1
                                    id="subscription-details-title"
                                    className="mt-1.5 text-xl font-medium tracking-[-0.01em] text-[#ededed]"
                                >
                                    {subscription.package.name}
                                </h1>
                            </div>

                            <form method="dialog">
                                <button
                                    type="submit"
                                    autoFocus
                                    aria-label="Close plan details"
                                    className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-[#ededed]/[0.08] bg-[#232325] text-[#a1a1a6] transition-colors duration-150 hover:text-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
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
                            </form>
                        </div>

                        <dl className="mt-5 grid grid-cols-2 gap-3 rounded-lg border border-[#ededed]/[0.06] bg-[#141415] p-4">
                            <div>
                                <dt className="text-xs text-[#85858b]">Rate</dt>
                                <dd className="mt-0.5 font-mono text-base font-medium tabular-nums text-[#ededed]">
                                    {formatPhp(subscription.package.price_cents)}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-[#85858b]">Duration</dt>
                                <dd className="mt-0.5 font-mono text-base font-medium tabular-nums text-[#ededed]">
                                    {subscription.package.duration_days} days
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-[#85858b]">Requested</dt>
                                <dd className="mt-0.5 font-mono text-sm tabular-nums text-[#a1a1a6]">
                                    {formatDate(subscription.requested_at)}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-[#85858b]">
                                    {subscription.expires_at ? 'Expires' : 'Activation'}
                                </dt>
                                <dd className="mt-0.5 font-mono text-sm tabular-nums text-[#a1a1a6]">
                                    {subscription.expires_at ? formatDate(subscription.expires_at) : 'At front desk'}
                                </dd>
                            </div>
                        </dl>

                        {subscription.package.description && (
                            <p className="mt-4 text-sm leading-relaxed text-[#a1a1a6]">
                                {subscription.package.description}
                            </p>
                        )}

                        {subscription.package.perks.length > 0 && (
                            <div className="mt-5">
                                <p className="text-xs font-medium text-[#85858b]">Included with this plan</p>
                                <ul className="mt-2.5 flex flex-col gap-2 text-sm text-[#a1a1a6]">
                                    {subscription.package.perks.map((perk) => (
                                        <li key={perk} className="flex items-start gap-2.5">
                                            <svg
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.5"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                className="mt-0.5 size-4 shrink-0 text-[#f97316]"
                                                aria-hidden="true"
                                            >
                                                <path d="M20 6 9 17l-5-5" />
                                            </svg>
                                            <span className="leading-snug">{perk}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#ededed]/[0.08] pt-4">
                            <span className="text-xs text-[#85858b]">
                                {subscription.status === 'pending'
                                    ? 'Bring exact cash or QR payment to reception'
                                    : 'Managed at GymBro Front Desk Reception'}
                            </span>
                            <form method="dialog">
                                <button
                                    type="submit"
                                    className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-[#ededed]/[0.1] bg-[#232325] px-4 text-sm font-medium text-[#ededed] transition-colors duration-150 hover:bg-[#2c2c2f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                                >
                                    Close
                                </button>
                            </form>
                        </div>
                    </div>
                </dialog>
            )}
        </DashboardLayout>
    );
}

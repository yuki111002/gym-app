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
                    className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
                >
                    {packages.map((pkg) => {
                        const isCoaching = pkg.package_type === 'coaching';

                        return (
                            <article
                                key={pkg.id}
                                onPointerMove={handleSpotlightMove}
                                onPointerLeave={handleSpotlightLeave}
                                onPointerCancel={handleSpotlightLeave}
                                className="obsidian-spotlight-banner flex flex-col justify-between rounded-2xl border border-white/15 bg-zinc-900/90 p-6"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ${
                                                isCoaching
                                                    ? 'bg-gym-accent/15 text-gym-accent ring-1 ring-gym-accent/35'
                                                    : 'bg-obsidian-orange/15 text-obsidian-orange-light ring-1 ring-obsidian-orange/35'
                                            }`}
                                        >
                                            {pkg.package_type}
                                        </span>
                                        <span className="text-xs font-semibold tracking-wide text-obsidian-muted uppercase tabular-nums">
                                            {pkg.duration_days} Days
                                        </span>
                                    </div>

                                    <h3 className="mt-4 font-display text-3xl font-bold tracking-wide text-obsidian-ink uppercase">
                                        {pkg.name}
                                    </h3>

                                    <p className="mt-3 font-display text-4xl font-bold tabular-nums text-obsidian-orange-light">
                                        {formatPrice(pkg.price_cents)}
                                    </p>

                                    <p className="mt-3 text-sm leading-relaxed text-obsidian-subtle">
                                        {pkg.description ??
                                            'Standard access package activated upon front-desk confirmation.'}
                                    </p>
                                </div>

                                <Form action="/subscriptions" method="post" className="mt-6">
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
        </DashboardLayout>
    );
}

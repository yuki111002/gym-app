import { Form, Link } from '@inertiajs/react';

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
            portalLabel="Member Portal"
            homeHref="/dashboard"
            navItems={memberNavItems}
            activeSection="packages"
        >
            <section className="rounded-2xl border border-gym-border bg-gym-surface p-6 shadow-lg shadow-black/25">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold tracking-widest text-gym-primary uppercase">
                            Memberships & 1-on-1 Coaching
                        </p>
                        <h2 className="mt-1 font-display text-3xl font-bold tracking-wide text-gym-ink uppercase">
                            Choose Your Training Plan
                        </h2>
                        <p className="mt-1 text-sm text-gym-subtle">
                            Select an active package below to submit a subscription request for front-desk approval.
                        </p>
                    </div>
                    <Link
                        href="/dashboard"
                        className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-gym-border bg-gym-card px-4 py-2 text-sm font-semibold text-gym-ink transition-colors duration-150 hover:border-gym-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary motion-reduce:transition-none"
                    >
                        Back to Overview
                    </Link>
                </div>

                {subscription && (
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gym-border bg-gym-canvas/60 px-4 py-3 text-sm">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-gym-subtle">Latest plan:</span>
                            <span className="font-semibold text-gym-ink">{subscription.package_name}</span>
                            <span className="rounded-full bg-gym-muted px-2.5 py-0.5 text-xs font-semibold tracking-wide text-gym-primary-hover uppercase">
                                {subscription.status}
                            </span>
                        </div>
                        {subscription.ends_at && (
                            <span className="text-xs text-gym-subtle">
                                Valid through {formatDate(subscription.ends_at)}
                            </span>
                        )}
                    </div>
                )}
            </section>

            {packages.length === 0 ? (
                <section className="mt-6 rounded-2xl border border-dashed border-gym-border bg-gym-surface p-10 text-center">
                    <p className="font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                        No Active Packages Available
                    </p>
                    <p className="mt-2 text-sm text-gym-subtle">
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
                                className="flex flex-col justify-between rounded-2xl border border-gym-border bg-gym-surface p-6 shadow-lg shadow-black/25 transition-colors duration-150 hover:border-gym-primary/60 motion-reduce:transition-none"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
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

                                    <h3 className="mt-4 font-display text-3xl font-bold tracking-wide text-gym-ink uppercase">
                                        {pkg.name}
                                    </h3>

                                    <p className="mt-3 font-display text-4xl font-bold tabular-nums text-gym-primary">
                                        {formatPrice(pkg.price_cents)}
                                    </p>

                                    <p className="mt-3 text-sm leading-relaxed text-gym-subtle">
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
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="min-h-11 w-full cursor-pointer rounded-lg bg-gym-primary px-4 py-2.5 text-sm font-bold tracking-wide text-gym-on-primary shadow-md shadow-gym-primary/20 transition-colors duration-150 hover:bg-gym-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary focus-visible:ring-offset-2 focus-visible:ring-offset-gym-surface disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                                            >
                                                {processing ? 'Submitting request...' : 'Avail Package'}
                                            </button>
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

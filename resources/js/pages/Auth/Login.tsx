import { Form, Head, Link, usePage } from '@inertiajs/react';

import type { SharedProps } from '@/types/auth';

export default function Login() {
    const { name, status } = usePage<SharedProps>().props;

    return (
        <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gym-canvas px-4 py-12 font-sans text-gym-ink sm:px-6">
            <Head title="Sign In" />

            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-gym-primary/15 blur-3xl"
            />

            <div className="relative w-full max-w-md rounded-2xl border border-gym-border bg-gym-surface p-6 shadow-2xl shadow-black/40 sm:p-8">
                <div className="mb-7 text-center">
                    <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-gym-primary text-gym-on-primary shadow-md shadow-gym-primary/25">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="size-6"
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
                    </div>
                    <p className="text-xs font-semibold tracking-widest text-gym-primary uppercase">
                        {name || 'GymBro'}
                    </p>
                    <h1 className="mt-1 font-display text-4xl font-bold tracking-wide text-gym-ink uppercase">
                        Sign In
                    </h1>
                    <p className="mt-1.5 text-sm text-gym-subtle">Access your member dashboard or personnel console.</p>
                </div>

                {status && (
                    <div
                        role="status"
                        className="mb-5 rounded-lg border border-gym-accent/40 bg-gym-accent/15 px-4 py-3 text-sm text-gym-accent"
                    >
                        {status}
                    </div>
                )}

                <Form action="/login" method="post" className="flex flex-col gap-5">
                    {({ errors, processing }) => (
                        <>
                            <div>
                                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-gym-ink">
                                    Email address
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    className="block min-h-11 w-full rounded-lg border border-gym-border bg-gym-canvas px-3.5 py-2.5 text-base text-gym-ink placeholder:text-gym-subtle/50 focus:border-gym-primary focus:outline-none focus:ring-2 focus:ring-gym-primary/40"
                                    placeholder="you@example.com"
                                />
                                {errors.email && (
                                    <p role="alert" className="mt-1.5 text-sm text-gym-danger">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-gym-ink">
                                    Password
                                </label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    className="block min-h-11 w-full rounded-lg border border-gym-border bg-gym-canvas px-3.5 py-2.5 text-base text-gym-ink placeholder:text-gym-subtle/50 focus:border-gym-primary focus:outline-none focus:ring-2 focus:ring-gym-primary/40"
                                    placeholder="Enter your password"
                                />
                                {errors.password && (
                                    <p role="alert" className="mt-1.5 text-sm text-gym-danger">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-gym-subtle select-none">
                                <input
                                    type="checkbox"
                                    name="remember"
                                    value="true"
                                    className="size-4 cursor-pointer rounded border-gym-border bg-gym-canvas text-gym-primary focus:ring-2 focus:ring-gym-primary"
                                />
                                <span>Keep me signed in on this device</span>
                            </label>

                            <button
                                type="submit"
                                disabled={processing}
                                className="min-h-12 w-full cursor-pointer rounded-lg bg-gym-primary px-5 py-3 text-base font-bold tracking-wide text-gym-on-primary shadow-md shadow-gym-primary/20 transition-colors duration-150 hover:bg-gym-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary focus-visible:ring-offset-2 focus-visible:ring-offset-gym-surface disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                            >
                                {processing ? 'Signing in...' : 'Sign in'}
                            </button>
                        </>
                    )}
                </Form>

                <p className="mt-6 text-center text-sm text-gym-subtle">
                    New to GymBro?{' '}
                    <Link
                        href="/register"
                        className="font-semibold text-gym-primary underline-offset-4 hover:text-gym-primary-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary"
                    >
                        Create a member account
                    </Link>
                </p>
            </div>
        </div>
    );
}

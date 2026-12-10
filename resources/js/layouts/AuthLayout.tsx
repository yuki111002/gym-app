import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import type { SharedProps } from '@/types/auth';

interface AuthLayoutProps {
    pageTitle: string;
    heading: string;
    subtitle: string;
    status?: string | null;
    footer: ReactNode;
    children: ReactNode;
}

export default function AuthLayout({ pageTitle, heading, subtitle, status, footer, children }: AuthLayoutProps) {
    const { name } = usePage<SharedProps>().props;
    const brandName = name && name !== 'Laravel' ? name : 'GymBro';

    return (
        <div className="relative flex min-h-screen flex-col overflow-hidden bg-obsidian font-sans text-obsidian-ink selection:bg-obsidian-orange selection:text-obsidian">
            <Head title={pageTitle} />

            <div aria-hidden="true" className="obsidian-auth-glow pointer-events-none absolute inset-0" />

            <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center px-4 pt-5 sm:px-6 lg:px-8">
                <Link
                    href="/"
                    prefetch
                    cacheFor="30s"
                    className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-zinc-300 backdrop-blur-md transition-colors duration-200 hover:border-white/20 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange motion-reduce:transition-none"
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                        aria-hidden="true"
                    >
                        <path d="m12 19-7-7 7-7" />
                        <path d="M19 12H5" />
                    </svg>
                    <span>Back to Home</span>
                </Link>
            </header>

            <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
                <div className="obsidian-auth-card w-full max-w-md rounded-2xl border border-white/15 bg-zinc-900/90 p-6 backdrop-blur-xl sm:p-8">
                    <div className="mb-7 text-center">
                        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-obsidian-orange text-obsidian shadow-lg shadow-obsidian-orange/25">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.3"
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
                        <p className="font-display text-sm font-bold tracking-[0.22em] text-obsidian-orange-light uppercase">
                            {brandName}
                        </p>
                        <h1 className="mt-1 font-display text-4xl font-bold tracking-wide text-obsidian-ink uppercase">
                            {heading}
                        </h1>
                        <p className="mt-1.5 text-sm leading-relaxed text-obsidian-muted">{subtitle}</p>
                    </div>

                    {status && (
                        <div
                            role="status"
                            className="mb-5 rounded-xl border border-gym-accent/40 bg-gym-accent/12 px-4 py-3 text-sm font-medium text-gym-accent"
                        >
                            {status}
                        </div>
                    )}

                    {children}

                    <p className="mt-6 text-center text-sm text-obsidian-muted">{footer}</p>
                </div>
            </main>
        </div>
    );
}

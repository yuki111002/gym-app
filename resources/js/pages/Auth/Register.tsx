import { Form, Link } from '@inertiajs/react';

import MagneticButton from '@/components/MagneticButton';
import AuthLayout from '@/layouts/AuthLayout';

const INPUT_CLASS =
    'obsidian-auth-input block min-h-12 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3.5 py-2.5 text-base text-white placeholder:text-zinc-500 transition-colors duration-150 hover:border-white/20 focus:border-obsidian-orange focus:outline-2 focus:outline-transparent focus:ring-2 focus:ring-obsidian-orange/25 motion-reduce:transition-none';

export default function Register() {
    return (
        <AuthLayout
            pageTitle="Create Account"
            heading="Join as a Member"
            subtitle="Create your account to pick a plan and check in at the desk."
            footer={
                <>
                    Already have an account?{' '}
                    <Link
                        href="/login"
                        prefetch
                        cacheFor="30s"
                        className="font-semibold text-obsidian-orange-light underline-offset-4 transition-colors duration-150 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                    >
                        Sign in
                    </Link>
                </>
            }
        >
            <Form action="/register" method="post" className="flex flex-col gap-4">
                {({ errors, processing }) => (
                    <>
                        <div>
                            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-obsidian-subtle">
                                Full name
                            </label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                autoComplete="name"
                                enterKeyHint="next"
                                required
                                aria-invalid={Boolean(errors.name)}
                                aria-describedby={errors.name ? 'name-error' : undefined}
                                className={INPUT_CLASS}
                                placeholder="Alex Rivera"
                            />
                            {errors.name && (
                                <p id="name-error" role="alert" className="mt-1.5 text-sm text-gym-danger">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-obsidian-subtle">
                                Email address
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="username"
                                spellCheck={false}
                                enterKeyHint="next"
                                required
                                aria-invalid={Boolean(errors.email)}
                                aria-describedby={errors.email ? 'email-error' : undefined}
                                className={INPUT_CLASS}
                                placeholder="you@example.com"
                            />
                            {errors.email && (
                                <p id="email-error" role="alert" className="mt-1.5 text-sm text-gym-danger">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-obsidian-subtle">
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="new-password"
                                enterKeyHint="next"
                                required
                                aria-invalid={Boolean(errors.password)}
                                aria-describedby={errors.password ? 'password-error' : undefined}
                                className={INPUT_CLASS}
                                placeholder="Minimum 8 characters"
                            />
                            {errors.password && (
                                <p id="password-error" role="alert" className="mt-1.5 text-sm text-gym-danger">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="password_confirmation"
                                className="mb-1.5 block text-sm font-medium text-obsidian-subtle"
                            >
                                Confirm password
                            </label>
                            <input
                                id="password_confirmation"
                                name="password_confirmation"
                                type="password"
                                autoComplete="new-password"
                                enterKeyHint="done"
                                required
                                aria-invalid={Boolean(errors.password_confirmation)}
                                aria-describedby={
                                    errors.password_confirmation ? 'password-confirmation-error' : undefined
                                }
                                className={INPUT_CLASS}
                                placeholder="Re-enter your password"
                            />
                            {errors.password_confirmation && (
                                <p
                                    id="password-confirmation-error"
                                    role="alert"
                                    className="mt-1.5 text-sm text-gym-danger"
                                >
                                    {errors.password_confirmation}
                                </p>
                            )}
                        </div>

                        <MagneticButton className="mt-2 w-full" maxOffset={4}>
                            <button
                                type="submit"
                                disabled={processing}
                                className="min-h-12 w-full cursor-pointer rounded-xl bg-obsidian-orange px-5 py-3 text-base font-bold tracking-wide text-obsidian shadow-lg shadow-obsidian-orange/25 transition-[background-color,box-shadow] duration-200 hover:bg-obsidian-orange-light hover:shadow-[0_0_24px_rgba(249,115,22,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                            >
                                {processing ? 'Creating account...' : 'Create member account'}
                            </button>
                        </MagneticButton>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}

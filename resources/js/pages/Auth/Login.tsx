import { Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';

import MagneticButton from '@/components/MagneticButton';
import AuthLayout from '@/layouts/AuthLayout';
import type { SharedProps } from '@/types/auth';

const INPUT_CLASS =
    'obsidian-auth-input block min-h-12 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3.5 py-2.5 text-base text-white placeholder:text-zinc-500 transition-colors duration-150 hover:border-white/20 focus:border-obsidian-orange focus:outline-2 focus:outline-transparent focus:ring-2 focus:ring-obsidian-orange/25 motion-reduce:transition-none';

export default function Login() {
    const { status } = usePage<SharedProps>().props;
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post('/login', {
            onFinish: () => reset('password'),
        });
    }

    return (
        <AuthLayout
            pageTitle="Sign In"
            heading="Sign In"
            subtitle="Sign in to your GymBro account."
            status={status}
            footer={
                <>
                    New to GymBro?{' '}
                    <Link
                        href="/register"
                        prefetch
                        cacheFor="30s"
                        className="font-semibold text-obsidian-orange-light underline-offset-4 transition-colors duration-150 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                    >
                        Create a member account
                    </Link>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div>
                    <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-obsidian-subtle">
                        Email address
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        value={data.email}
                        onChange={(event) => setData('email', event.target.value)}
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
                        value={data.password}
                        onChange={(event) => setData('password', event.target.value)}
                        autoComplete="current-password"
                        enterKeyHint="done"
                        required
                        aria-invalid={Boolean(errors.password)}
                        aria-describedby={errors.password ? 'password-error' : undefined}
                        className={INPUT_CLASS}
                        placeholder="Enter your password"
                    />
                    {errors.password && (
                        <p id="password-error" role="alert" className="mt-1.5 text-sm text-gym-danger">
                            {errors.password}
                        </p>
                    )}
                </div>

                <label
                    htmlFor="remember"
                    className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-obsidian-subtle select-none"
                >
                    <input
                        id="remember"
                        type="checkbox"
                        name="remember"
                        checked={data.remember}
                        onChange={(event) => setData('remember', event.target.checked)}
                        className="size-4 cursor-pointer rounded border-white/20 bg-zinc-950/80 accent-obsidian-orange focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                    />
                    <span>Keep me signed in on this device</span>
                </label>

                <MagneticButton className="w-full" maxOffset={4}>
                    <button
                        type="submit"
                        disabled={processing}
                        className="min-h-12 w-full cursor-pointer rounded-xl bg-obsidian-orange px-5 py-3 text-base font-bold tracking-wide text-obsidian shadow-lg shadow-obsidian-orange/25 transition-[background-color,box-shadow] duration-200 hover:bg-obsidian-orange-light hover:shadow-[0_0_24px_rgba(249,115,22,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                    >
                        {processing ? 'Signing in...' : 'Sign in'}
                    </button>
                </MagneticButton>
            </form>
        </AuthLayout>
    );
}

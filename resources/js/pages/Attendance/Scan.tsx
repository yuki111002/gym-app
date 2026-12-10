import { Form, Link, router, usePage } from '@inertiajs/react';
import { Html5Qrcode } from 'html5-qrcode';
import { useEffect, useRef, useState } from 'react';

import MagneticButton from '@/components/MagneticButton';
import DashboardLayout from '@/layouts/DashboardLayout';
import { memberNavItems } from '@/pages/Dashboard/Member';
import { type AttendanceLogItem, type MemberSubscriptionSummary, formatDate, formatDateTime } from '@/types/auth';

interface AttendanceScanProps {
    logs: AttendanceLogItem[];
    subscription: MemberSubscriptionSummary | null;
}

const SCANNER_ELEMENT_ID = 'gymbro-qr-scanner';

export default function AttendanceScan({ logs, subscription }: AttendanceScanProps) {
    const { flash } = usePage();
    const checkInStatus = typeof flash.check_in_status === 'string' ? flash.check_in_status : null;
    const checkInMessage = typeof flash.check_in_message === 'string' ? flash.check_in_message : null;

    const scannerRef = useRef<Html5Qrcode | null>(null);
    const submittingRef = useRef(false);
    const [cameraActive, setCameraActive] = useState(false);
    const [cameraError, setCameraError] = useState<string | null>(null);

    async function stopCamera() {
        const scanner = scannerRef.current;
        scannerRef.current = null;
        setCameraActive(false);

        if (!scanner) return;

        try {
            if (scanner.isScanning) {
                await scanner.stop();
            }
            scanner.clear();
        } catch {
            // Ignore teardown errors when camera stream is already released.
        }
    }

    async function startCamera() {
        setCameraError(null);
        submittingRef.current = false;

        try {
            const scanner = new Html5Qrcode(SCANNER_ELEMENT_ID);
            scannerRef.current = scanner;

            await scanner.start(
                { facingMode: 'environment' },
                { fps: 10, qrbox: { width: 220, height: 220 } },
                (decodedText) => {
                    if (submittingRef.current) return;
                    submittingRef.current = true;
                    void stopCamera();
                    router.post('/attendance/check-in', { token: decodedText });
                },
                () => {
                    // Ignore per-frame decode misses while scanning.
                },
            );

            setCameraActive(true);
        } catch (error) {
            scannerRef.current = null;
            setCameraActive(false);
            const detail = error instanceof Error ? error.message : 'Camera access was denied or unavailable.';
            setCameraError(`Unable to start camera (${detail}). Use the manual check-in code below instead.`);
        }
    }

    useEffect(() => {
        return () => {
            void stopCamera();
        };
    }, []);

    return (
        <DashboardLayout
            title="QR Attendance"
            homeHref="/dashboard"
            navItems={memberNavItems}
            activeSection="attendance"
        >
            {checkInStatus && checkInMessage && (
                <div
                    role={checkInStatus === 'valid' ? 'status' : 'alert'}
                    className={`mb-6 flex flex-col gap-3 rounded-2xl border p-4 text-sm font-medium sm:flex-row sm:items-center sm:justify-between ${
                        checkInStatus === 'valid'
                            ? 'border-gym-accent/40 bg-gym-accent/12 text-gym-accent'
                            : 'border-gym-danger/40 bg-gym-danger/12 text-gym-danger'
                    }`}
                >
                    <div className="flex items-center gap-3">
                        <span
                            className={`size-2.5 shrink-0 rounded-full ${
                                checkInStatus === 'valid' ? 'bg-gym-accent' : 'bg-gym-danger'
                            }`}
                            aria-hidden="true"
                        />
                        <span>{checkInMessage}</span>
                    </div>
                    {checkInStatus !== 'valid' && (
                        <Link
                            href="/packages"
                            prefetch
                            cacheFor="30s"
                            className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-obsidian-orange px-3.5 py-1.5 text-xs font-bold tracking-wide text-obsidian uppercase transition-colors duration-150 hover:bg-obsidian-orange-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                            View Packages
                        </Link>
                    )}
                </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <section className="obsidian-portal-card rounded-2xl border border-white/15 bg-zinc-900/90 p-6 lg:col-span-7">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.2em] text-obsidian-orange-light uppercase">
                                Front-Desk Check-In
                            </p>
                            <h2 className="mt-1 font-display text-3xl font-bold tracking-wide text-obsidian-ink uppercase">
                                Scan Daily Gym QR
                            </h2>
                        </div>
                        <span
                            className={`inline-flex w-fit items-center rounded-full border px-3 py-1 text-xs font-semibold tracking-wide uppercase ${
                                subscription?.status === 'active'
                                    ? 'border-gym-accent/35 bg-gym-accent/12 text-gym-accent'
                                    : 'border-obsidian-orange/35 bg-obsidian-orange/15 text-obsidian-orange-light'
                            }`}
                        >
                            {subscription
                                ? `${subscription.status} · ${subscription.ends_at ? formatDate(subscription.ends_at) : 'Unactivated'}`
                                : 'No active plan'}
                        </span>
                    </div>

                    <div className="mt-5 overflow-hidden rounded-xl border border-white/10 bg-zinc-950/85 p-4">
                        <div
                            id={SCANNER_ELEMENT_ID}
                            className={`mx-auto w-full max-w-sm overflow-hidden rounded-lg ${
                                cameraActive ? 'min-h-64' : 'hidden'
                            }`}
                        />

                        {!cameraActive && (
                            <div className="flex flex-col items-center justify-center py-8 text-center">
                                <span className="flex size-14 items-center justify-center rounded-2xl border border-obsidian-orange/25 bg-obsidian-orange/10 text-obsidian-orange-light">
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="size-7"
                                        aria-hidden="true"
                                    >
                                        <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                                        <circle cx="12" cy="13" r="3" />
                                    </svg>
                                </span>
                                <p className="mt-3 text-sm font-medium text-obsidian-ink">
                                    Point your camera at the front-desk QR code
                                </p>
                                <p className="mt-1 text-xs text-obsidian-muted">
                                    Codes rotate daily in UTC. Screenshots from earlier days will be rejected.
                                </p>
                            </div>
                        )}

                        <div className="mt-4 flex justify-center">
                            {cameraActive ? (
                                <button
                                    type="button"
                                    onClick={() => void stopCamera()}
                                    className="min-h-11 cursor-pointer rounded-xl border border-white/15 bg-white/[0.05] px-5 py-2 text-sm font-semibold text-zinc-200 transition-colors duration-150 hover:border-gym-danger/50 hover:bg-gym-danger/10 hover:text-gym-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian-orange"
                                >
                                    Stop Camera
                                </button>
                            ) : (
                                <MagneticButton maxOffset={4}>
                                    <button
                                        type="button"
                                        onClick={() => void startCamera()}
                                        className="min-h-11 cursor-pointer rounded-xl bg-obsidian-orange px-5 py-2.5 text-sm font-bold tracking-wide text-obsidian shadow-lg shadow-obsidian-orange/25 transition-[background-color,box-shadow] duration-200 hover:bg-obsidian-orange-light hover:shadow-[0_0_24px_rgba(249,115,22,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
                                    >
                                        Start Camera Scanner
                                    </button>
                                </MagneticButton>
                            )}
                        </div>

                        {cameraError && (
                            <p role="alert" className="mt-3 text-center text-xs text-gym-danger">
                                {cameraError}
                            </p>
                        )}
                    </div>

                    <div className="mt-6 border-t border-white/10 pt-6">
                        <h3 className="font-display text-xl font-bold tracking-wide text-obsidian-ink uppercase">
                            Manual Code Fallback
                        </h3>
                        <p className="mt-1 text-xs text-obsidian-muted">
                            No webcam? Paste today&apos;s front-desk check-in code below.
                        </p>

                        <Form
                            action="/attendance/check-in"
                            method="post"
                            className="mt-4 flex flex-col gap-3 sm:flex-row"
                        >
                            {({ errors, processing }) => (
                                <div className="flex w-full flex-col gap-2">
                                    <div className="flex flex-col gap-2.5 sm:flex-row">
                                        <label htmlFor="check-in-token" className="sr-only">
                                            Daily check-in code
                                        </label>
                                        <input
                                            id="check-in-token"
                                            name="token"
                                            type="text"
                                            required
                                            autoComplete="off"
                                            spellCheck={false}
                                            enterKeyHint="done"
                                            aria-invalid={Boolean(errors.token)}
                                            aria-describedby={errors.token ? 'token-error' : undefined}
                                            placeholder="GYM-YYYY-MM-DD-XXXXXXXXXXXXXXXX"
                                            className="obsidian-auth-input min-h-12 flex-1 rounded-xl border border-white/10 bg-zinc-950/80 px-3.5 py-2.5 font-mono text-base text-white placeholder:text-zinc-500 transition-colors duration-150 hover:border-white/20 focus:border-obsidian-orange focus:outline-2 focus:outline-transparent focus:ring-2 focus:ring-obsidian-orange/25 motion-reduce:transition-none"
                                        />
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="min-h-12 shrink-0 cursor-pointer rounded-xl bg-obsidian-orange px-5 py-2.5 text-sm font-bold tracking-wide text-obsidian shadow-lg shadow-obsidian-orange/25 transition-[background-color,box-shadow] duration-200 hover:bg-obsidian-orange-light hover:shadow-[0_0_22px_rgba(249,115,22,0.4)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                                        >
                                            {processing ? 'Checking in...' : 'Check In'}
                                        </button>
                                    </div>
                                    {errors.token && (
                                        <p id="token-error" role="alert" className="text-sm text-gym-danger">
                                            {errors.token}
                                        </p>
                                    )}
                                </div>
                            )}
                        </Form>
                    </div>
                </section>

                <section
                    aria-label="Recent check-in history"
                    className="obsidian-portal-card rounded-2xl border border-white/15 bg-zinc-900/90 p-6 lg:col-span-5"
                >
                    <p className="text-xs font-semibold tracking-[0.2em] text-obsidian-muted uppercase">History</p>
                    <h2 className="mt-1 font-display text-2xl font-bold tracking-wide text-obsidian-ink uppercase">
                        Recent Check-Ins
                    </h2>

                    {logs.length === 0 ? (
                        <div className="mt-5 rounded-xl border border-dashed border-white/15 bg-zinc-950/60 p-8 text-center">
                            <p className="text-sm font-medium text-obsidian-ink">No check-ins recorded yet</p>
                            <p className="mt-1 text-xs text-obsidian-muted">
                                Scan today&apos;s front-desk QR code to log your first gym visit.
                            </p>
                        </div>
                    ) : (
                        <ul className="mt-4 flex flex-col gap-3">
                            {logs.map((log) => {
                                const isValid = log.status === 'valid';
                                return (
                                    <li
                                        key={log.id}
                                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-950/75 px-4 py-3"
                                    >
                                        <span className="text-sm font-medium tabular-nums text-obsidian-ink">
                                            {formatDateTime(log.checked_in_at)}
                                        </span>
                                        <span
                                            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide uppercase ${
                                                isValid
                                                    ? 'border-gym-accent/35 bg-gym-accent/12 text-gym-accent'
                                                    : 'border-gym-danger/35 bg-gym-danger/12 text-gym-danger'
                                            }`}
                                        >
                                            {isValid ? 'Valid' : 'Denied (Expired)'}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>
            </div>
        </DashboardLayout>
    );
}

import { Link, router, usePage } from '@inertiajs/react';
import { Html5Qrcode } from 'html5-qrcode';
import { useEffect, useRef, useState } from 'react';

import DashboardLayout from '@/layouts/DashboardLayout';
import { memberNavItems } from '@/pages/Dashboard/Member';
import {
    type AttendanceLogItem,
    type MemberSubscriptionSummary,
    type SharedProps,
    formatDate,
    formatDateTime,
} from '@/types/auth';

interface AttendanceScanProps {
    logs: AttendanceLogItem[];
    subscription: MemberSubscriptionSummary | null;
    has_active_membership: boolean;
}

const SCANNER_ELEMENT_ID = 'gymbro-qr-scanner';

export default function AttendanceScan({ logs, subscription, has_active_membership }: AttendanceScanProps) {
    const { flash, errors } = usePage<SharedProps & { errors?: Record<string, string> }>().props;
    const checkInStatus =
        flash && typeof (flash as Record<string, unknown>).check_in_status === 'string'
            ? ((flash as Record<string, unknown>).check_in_status as string)
            : null;
    const checkInMessage =
        flash && typeof (flash as Record<string, unknown>).check_in_message === 'string'
            ? ((flash as Record<string, unknown>).check_in_message as string)
            : null;
    const tokenError = typeof errors?.token === 'string' ? errors.token : null;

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
        if (!has_active_membership) return;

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
            setCameraError(`Unable to start camera (${detail}). Allow camera access in your browser to scan the QR.`);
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
                    className={`mb-6 flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm font-normal ${
                        checkInStatus === 'valid'
                            ? 'border-[#4cc38a]/25 bg-[#4cc38a]/10 text-[#4cc38a]'
                            : 'border-[#e5484d]/25 bg-[#e5484d]/10 text-[#e5484d]'
                    }`}
                >
                    <span
                        className={`size-1.5 shrink-0 rounded-full ${
                            checkInStatus === 'valid' ? 'bg-[#4cc38a]' : 'bg-[#e5484d]'
                        }`}
                        aria-hidden="true"
                    />
                    <span>{checkInMessage}</span>
                </div>
            )}

            {tokenError && (
                <div
                    role="alert"
                    className="mb-6 flex items-center gap-2.5 rounded-lg border border-[#e5484d]/25 bg-[#e5484d]/10 px-4 py-3 text-sm text-[#e5484d]"
                >
                    <span className="size-1.5 shrink-0 rounded-full bg-[#e5484d]" aria-hidden="true" />
                    <span>{tokenError}</span>
                </div>
            )}

            {!has_active_membership ? (
                <section
                    aria-label="QR attendance locked"
                    className="relative max-w-2xl rounded-xl border border-[#ededed]/[0.08] bg-[#19191b] p-6"
                >
                    <span aria-hidden="true" className="absolute inset-y-6 left-0 w-0.5 rounded-r bg-[#e5a93c]" />

                    <div className="flex items-start gap-4">
                        <span
                            aria-hidden="true"
                            className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-[#ededed]/[0.08] bg-[#232325] text-[#a1a1a6]"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="size-4"
                            >
                                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                        </span>

                        <div className="min-w-0 flex-1">
                            <span className="inline-flex items-center gap-2 text-xs font-medium text-[#e5a93c]">
                                <span aria-hidden="true" className="size-1.5 rounded-full bg-[#e5a93c]" />
                                <span>
                                    {subscription?.status === 'pending'
                                        ? 'Pending front-desk approval'
                                        : 'Active membership required'}
                                </span>
                            </span>

                            <h2 className="mt-2 text-xl font-medium tracking-[-0.01em] text-[#ededed]">
                                QR floor check-in is locked
                            </h2>

                            <p className="mt-2 text-sm leading-relaxed text-[#a1a1a6]">
                                {subscription?.status === 'pending'
                                    ? `Your request for ${subscription.package.name} is awaiting front-desk payment and approval. Camera QR check-in unlocks immediately once staff activates your pass.`
                                    : 'Camera QR check-in is available once you hold an approved, active gym membership or coaching package.'}
                            </p>

                            <div className="mt-5 flex flex-wrap items-center gap-3">
                                <Link
                                    href="/packages"
                                    prefetch
                                    cacheFor="30s"
                                    className="inline-flex h-9 items-center justify-center rounded-lg bg-[#f97316] px-4 text-sm font-medium text-[#0f0f10] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#fb923c] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
                                >
                                    {subscription?.status === 'pending' ? 'View plan status' : 'Browse packages'}
                                </Link>
                                <Link
                                    href="/dashboard"
                                    prefetch
                                    cacheFor="30s"
                                    className="inline-flex h-9 items-center justify-center rounded-lg border border-[#ededed]/[0.08] bg-[#232325] px-4 text-sm font-medium text-[#a1a1a6] transition-colors duration-150 hover:text-[#ededed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                                >
                                    Back to overview
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <section className="rounded-xl border border-[#ededed]/[0.08] bg-[#19191b] p-6 lg:col-span-7">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-xl font-medium tracking-[-0.01em] text-[#ededed]">
                                    Scan daily gym QR
                                </h2>
                                <p className="mt-1 text-sm text-[#a1a1a6]">
                                    Use your device camera to scan today&apos;s reception QR code
                                </p>
                            </div>
                            <span className="inline-flex w-fit items-center gap-2 font-mono text-xs tabular-nums text-[#4cc38a]">
                                <span aria-hidden="true" className="size-1.5 rounded-full bg-[#4cc38a]" />
                                <span>
                                    Active ·{' '}
                                    {subscription?.expires_at ? formatDate(subscription.expires_at) : 'Verified'}
                                </span>
                            </span>
                        </div>

                        <div className="mt-5 overflow-hidden rounded-lg border border-[#ededed]/[0.08] bg-[#141415] p-5">
                            <div
                                id={SCANNER_ELEMENT_ID}
                                className={`mx-auto w-full max-w-sm overflow-hidden rounded-lg ${
                                    cameraActive ? 'min-h-64' : 'hidden'
                                }`}
                            />

                            {!cameraActive && (
                                <div className="flex flex-col items-center justify-center py-8 text-center">
                                    <span className="flex size-12 items-center justify-center rounded-lg border border-[#ededed]/[0.08] bg-[#19191b] text-[#a1a1a6]">
                                        <svg
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            className="size-5"
                                            aria-hidden="true"
                                        >
                                            <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                                            <circle cx="12" cy="13" r="3" />
                                        </svg>
                                    </span>
                                    <p className="mt-3 text-sm font-medium text-[#ededed]">
                                        Point your camera at the front-desk QR code
                                    </p>
                                    <p className="mt-1 text-xs text-[#85858b]">
                                        Codes rotate daily in UTC — screenshots from earlier days are rejected
                                    </p>
                                </div>
                            )}

                            <div className="mt-4 flex justify-center">
                                {cameraActive ? (
                                    <button
                                        type="button"
                                        onClick={() => void stopCamera()}
                                        className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-[#ededed]/[0.1] bg-[#232325] px-5 text-sm font-medium text-[#ededed] transition-colors duration-150 hover:border-[#e5484d]/50 hover:text-[#e5484d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f97316]"
                                    >
                                        Stop camera
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => void startCamera()}
                                        className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg bg-[#f97316] px-5 text-sm font-medium text-[#0f0f10] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#fb923c] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ededed]"
                                    >
                                        Start camera scanner
                                    </button>
                                )}
                            </div>

                            {cameraError && (
                                <p role="alert" className="mt-3 text-center text-xs text-[#e5484d]">
                                    {cameraError}
                                </p>
                            )}
                        </div>
                    </section>

                    <section
                        aria-label="Recent check-in history"
                        className="rounded-xl border border-[#ededed]/[0.08] bg-[#19191b] p-6 lg:col-span-5"
                    >
                        <h2 className="text-base font-medium text-[#ededed]">Recent check-ins</h2>
                        <p className="mt-0.5 text-xs text-[#85858b]">Latest 20 verified floor entries</p>

                        {logs.length === 0 ? (
                            <div className="mt-5 rounded-lg border border-dashed border-[#ededed]/[0.08] bg-[#141415] p-8 text-center">
                                <p className="text-sm font-medium text-[#ededed]">No check-ins recorded yet</p>
                                <p className="mt-1 text-xs text-[#85858b]">
                                    Scan today&apos;s front-desk QR code to log your first visit
                                </p>
                            </div>
                        ) : (
                            <ul className="mt-4 divide-y divide-[#ededed]/[0.08]">
                                {logs.map((log) => {
                                    const isValid = log.status === 'valid';
                                    return (
                                        <li
                                            key={log.id}
                                            className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                                        >
                                            <span className="font-mono text-xs tabular-nums text-[#ededed]">
                                                {formatDateTime(log.checked_in_at)}
                                            </span>
                                            <span
                                                className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-medium ${
                                                    isValid ? 'text-[#4cc38a]' : 'text-[#e5484d]'
                                                }`}
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className={`size-1.5 rounded-full ${
                                                        isValid ? 'bg-[#4cc38a]' : 'bg-[#e5484d]'
                                                    }`}
                                                />
                                                <span>{isValid ? 'Valid' : 'Denied'}</span>
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </section>
                </div>
            )}
        </DashboardLayout>
    );
}

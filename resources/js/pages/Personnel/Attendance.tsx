import { router } from '@inertiajs/react';
import { QRCodeSVG } from 'qrcode.react';
import { type FormEvent, useState } from 'react';

import DashboardLayout from '@/layouts/DashboardLayout';
import { personnelNavItems } from '@/pages/Dashboard/Personnel';
import {
    type AppliedAttendanceFilters,
    type AttendanceCounts,
    type PersonnelAttendanceRow,
    formatDateTime,
} from '@/types/auth';

interface PersonnelAttendanceProps {
    qr_token: string;
    qr_date: string;
    logs: PersonnelAttendanceRow[];
    counts: AttendanceCounts;
    filters: AppliedAttendanceFilters;
}

const statusTabs: { id: keyof AttendanceCounts; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'valid', label: 'Valid' },
    { id: 'denied_expired', label: 'Denied / Expired' },
];

export default function PersonnelAttendance({ qr_token, qr_date, logs, counts, filters }: PersonnelAttendanceProps) {
    const [dateInput, setDateInput] = useState(filters.date);
    const [copied, setCopied] = useState(false);

    function applyFilters(nextDate: string, nextStatus: string) {
        const params: Record<string, string> = {};
        if (nextDate.trim()) {
            params.date = nextDate.trim();
        }
        if (nextStatus && nextStatus !== 'all') {
            params.status = nextStatus;
        }

        router.get('/personnel/attendance', params, {
            preserveState: true,
            replace: true,
        });
    }

    function handleDateSubmit(event: FormEvent) {
        event.preventDefault();
        applyFilters(dateInput, filters.status);
    }

    async function copyToken() {
        try {
            await navigator.clipboard.writeText(qr_token);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    }

    return (
        <DashboardLayout
            title="QR Display & Attendance Logs"
            portalLabel="Personnel Console"
            homeHref="/personnel/dashboard"
            navItems={personnelNavItems}
            activeSection="attendance"
        >
            <section className="rounded-2xl border border-gym-border bg-gym-surface p-6 shadow-lg shadow-black/25">
                <div className="flex flex-col items-center gap-6 md:flex-row md:items-center">
                    <div className="shrink-0 rounded-2xl bg-white p-4 shadow-md">
                        <QRCodeSVG
                            value={qr_token}
                            size={200}
                            level="M"
                            title={`Front-desk check-in QR for ${qr_date}`}
                        />
                    </div>

                    <div className="min-w-0 flex-1 text-center md:text-left">
                        <p className="text-xs font-semibold tracking-widest text-gym-accent uppercase">
                            Front-Desk Daily Check-In Code
                        </p>
                        <h2 className="mt-1 font-display text-3xl font-bold tracking-wide text-gym-ink uppercase">
                            Valid for {qr_date} (UTC)
                        </h2>
                        <p className="mt-1.5 text-sm text-gym-subtle">
                            Display this QR code at the reception desk. The signature rotates automatically every UTC
                            day so old screenshots cannot be reused.
                        </p>

                        <div className="mt-4 flex flex-col items-center gap-2 sm:flex-row md:items-stretch">
                            <code className="flex min-h-11 w-full items-center justify-center rounded-lg border border-gym-border bg-gym-canvas px-4 py-2 font-mono text-sm font-semibold tracking-wider text-gym-primary sm:w-auto">
                                {qr_token}
                            </code>
                            <button
                                type="button"
                                onClick={() => void copyToken()}
                                className="min-h-11 shrink-0 cursor-pointer rounded-lg border border-gym-border bg-gym-card px-4 py-2 text-sm font-semibold text-gym-ink transition-colors duration-150 hover:border-gym-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary"
                            >
                                {copied ? 'Copied!' : 'Copy Code'}
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <section className="mt-6 rounded-2xl border border-gym-border bg-gym-surface p-5 shadow-lg shadow-black/25">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div role="tablist" aria-label="Filter attendance logs by status" className="flex flex-wrap gap-2">
                        {statusTabs.map((tab) => {
                            const active = filters.status === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => applyFilters(dateInput, tab.id)}
                                    className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary motion-reduce:transition-none ${
                                        active
                                            ? 'bg-gym-primary text-gym-on-primary shadow-sm'
                                            : 'border border-gym-border bg-gym-card text-gym-subtle hover:text-gym-ink'
                                    }`}
                                >
                                    <span>{tab.label}</span>
                                    <span
                                        className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                                            active ? 'bg-black/15 text-gym-on-primary' : 'bg-gym-canvas text-gym-subtle'
                                        }`}
                                    >
                                        {counts[tab.id]}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <form onSubmit={handleDateSubmit} className="flex flex-wrap items-center gap-2">
                        <label htmlFor="attendance-date" className="sr-only">
                            Filter by UTC date
                        </label>
                        <input
                            id="attendance-date"
                            type="date"
                            value={dateInput}
                            onChange={(event) => {
                                setDateInput(event.target.value);
                                applyFilters(event.target.value, filters.status);
                            }}
                            className="min-h-11 rounded-lg border border-gym-border bg-gym-canvas px-3 py-2 text-sm text-gym-ink focus:border-gym-primary focus:outline-none focus:ring-2 focus:ring-gym-primary/40"
                        />
                        {(filters.date || filters.status !== 'all') && (
                            <button
                                type="button"
                                onClick={() => {
                                    setDateInput('');
                                    applyFilters('', 'all');
                                }}
                                className="min-h-11 cursor-pointer rounded-lg border border-gym-border bg-gym-card px-3.5 py-2 text-sm font-semibold text-gym-subtle hover:text-gym-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gym-primary"
                            >
                                Reset
                            </button>
                        )}
                    </form>
                </div>

                {logs.length === 0 ? (
                    <div className="mt-6 rounded-xl border border-dashed border-gym-border bg-gym-canvas/40 p-10 text-center">
                        <p className="font-display text-2xl font-bold tracking-wide text-gym-ink uppercase">
                            No Attendance Logs Found
                        </p>
                        <p className="mt-1 text-sm text-gym-subtle">
                            Member check-ins will appear here as soon as members scan the front-desk QR code.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Mobile cards */}
                        <div className="mt-5 flex flex-col gap-3 md:hidden">
                            {logs.map((log) => {
                                const isValid = log.status === 'valid';
                                return (
                                    <div
                                        key={log.id}
                                        className="rounded-xl border border-gym-border bg-gym-card/60 p-4"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold text-gym-ink">{log.member_name}</p>
                                                <p className="truncate text-xs text-gym-subtle">{log.member_email}</p>
                                            </div>
                                            <span
                                                className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${
                                                    isValid
                                                        ? 'border-gym-accent/40 bg-gym-accent/15 text-gym-accent'
                                                        : 'border-gym-danger/40 bg-gym-danger/15 text-gym-danger'
                                                }`}
                                            >
                                                {isValid ? 'valid' : 'denied_expired'}
                                            </span>
                                        </div>
                                        <p className="mt-2.5 text-xs tabular-nums text-gym-subtle">
                                            {formatDateTime(log.checked_in_at)}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Desktop table */}
                        <div className="mt-5 hidden overflow-x-auto md:block">
                            <table className="w-full border-collapse text-left text-sm">
                                <thead>
                                    <tr className="border-b border-gym-border text-xs font-semibold tracking-wider text-gym-subtle uppercase">
                                        <th className="py-3 pr-4">Member</th>
                                        <th className="px-4 py-3">Checked In (UTC)</th>
                                        <th className="py-3 pl-4 text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gym-border/70">
                                    {logs.map((log) => {
                                        const isValid = log.status === 'valid';
                                        return (
                                            <tr
                                                key={log.id}
                                                className="transition-colors duration-150 hover:bg-gym-card/40"
                                            >
                                                <td className="py-3.5 pr-4">
                                                    <p className="font-semibold text-gym-ink">{log.member_name}</p>
                                                    <p className="text-xs text-gym-subtle">{log.member_email}</p>
                                                </td>
                                                <td className="px-4 py-3.5 tabular-nums text-gym-subtle">
                                                    {formatDateTime(log.checked_in_at)}
                                                </td>
                                                <td className="py-3.5 pl-4 text-right">
                                                    <span
                                                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide uppercase ${
                                                            isValid
                                                                ? 'border-gym-accent/40 bg-gym-accent/15 text-gym-accent'
                                                                : 'border-gym-danger/40 bg-gym-danger/15 text-gym-danger'
                                                        }`}
                                                    >
                                                        {isValid ? 'valid' : 'denied_expired'}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </section>
        </DashboardLayout>
    );
}

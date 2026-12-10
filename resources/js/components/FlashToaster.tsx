import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef } from 'react';
import { Toaster, toast } from 'sonner';

import type { FlashPayload } from '@/types/auth';

interface FlashToasterProps {
    initialFlash?: FlashPayload | null;
}

type DocumentWithAriaNotify = Document & {
    ariaNotify?: (announcement: string, options?: { priority?: 'normal' | 'high' }) => void;
};

function announceForScreenReaders(message: string, priority: 'normal' | 'high' = 'normal') {
    if (typeof document === 'undefined') return;
    const doc = document as DocumentWithAriaNotify;
    if (typeof doc.ariaNotify === 'function') {
        try {
            doc.ariaNotify(message, { priority });
        } catch {
            // Fall back to Sonner's built-in ARIA live region.
        }
    }
}

export default function FlashToaster({ initialFlash = null }: FlashToasterProps) {
    const shownIdsRef = useRef<Set<string>>(new Set());

    const showFlash = useCallback((flash: FlashPayload | null | undefined) => {
        if (!flash || typeof flash.id !== 'string' || flash.id === '') return;
        if (shownIdsRef.current.has(flash.id)) return;

        shownIdsRef.current.add(flash.id);

        if (flash.success) {
            toast.success(flash.success, { id: `${flash.id}:success` });
            announceForScreenReaders(flash.success, 'normal');
        }
        if (flash.error) {
            toast.error(flash.error, { id: `${flash.id}:error` });
            announceForScreenReaders(flash.error, 'high');
        }
        if (flash.info) {
            toast.info(flash.info, { id: `${flash.id}:info` });
            announceForScreenReaders(flash.info, 'normal');
        }
    }, []);

    useEffect(() => {
        showFlash(initialFlash);
    }, [initialFlash, showFlash]);

    useEffect(() => {
        return router.on('navigate', (event) => {
            const pageProps = event.detail.page.props as { flash?: FlashPayload | null } | undefined;
            showFlash(pageProps?.flash ?? null);
        });
    }, [showFlash]);

    return (
        <Toaster
            position="bottom-right"
            duration={3800}
            closeButton
            expand={false}
            theme="dark"
            gap={10}
            containerAriaLabel="Notifications"
            icons={{
                success: <span aria-hidden="true" className="inline-block size-2 shrink-0 rounded-full bg-[#4cc38a]" />,
                error: <span aria-hidden="true" className="inline-block size-2 shrink-0 rounded-full bg-[#e5484d]" />,
                info: <span aria-hidden="true" className="inline-block size-2 shrink-0 rounded-full bg-[#f97316]" />,
            }}
            toastOptions={{
                classNames: {
                    toast: 'gymbro-toast group flex w-full max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-zinc-800 bg-[#111113] px-4 py-3 text-sm font-normal text-[#ededed] shadow-[0_14px_36px_-12px_rgba(0,0,0,0.85)]',
                    title: 'text-sm font-normal leading-snug text-[#ededed]',
                    description: 'text-xs leading-relaxed text-[#a1a1a6]',
                    closeButton:
                        '!border-zinc-800 !bg-[#19191b] !text-[#a1a1a6] transition-colors duration-150 hover:!border-zinc-700 hover:!bg-[#232325] hover:!text-[#ededed] focus-visible:!outline-2 focus-visible:!outline-offset-2 focus-visible:!outline-[#f97316]',
                },
            }}
        />
    );
}

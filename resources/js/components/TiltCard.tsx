import { type PointerEvent, type ReactNode, useEffect, useRef } from 'react';

interface TiltCardProps {
    children: ReactNode;
    className?: string;
    maxTilt?: number;
}

export default function TiltCard({ children, className = '', maxTilt = 6 }: TiltCardProps) {
    const cardRef = useRef<HTMLElement>(null);
    const enabledRef = useRef(false);
    const rafRef = useRef(0);

    useEffect(() => {
        const finePointerQuery = window.matchMedia('(pointer: fine)');
        const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

        function syncEnabled() {
            const enabled = finePointerQuery.matches && !reducedMotionQuery.matches;
            enabledRef.current = enabled;

            if (!enabled && cardRef.current) {
                cancelAnimationFrame(rafRef.current);
                cardRef.current.dataset.tiltActive = 'false';
                cardRef.current.style.setProperty('--rx', '0deg');
                cardRef.current.style.setProperty('--ry', '0deg');
            }
        }

        syncEnabled();
        finePointerQuery.addEventListener('change', syncEnabled);
        reducedMotionQuery.addEventListener('change', syncEnabled);

        return () => {
            cancelAnimationFrame(rafRef.current);
            finePointerQuery.removeEventListener('change', syncEnabled);
            reducedMotionQuery.removeEventListener('change', syncEnabled);
        };
    }, []);

    function handlePointerMove(event: PointerEvent<HTMLElement>) {
        if (!enabledRef.current || event.pointerType !== 'mouse') return;

        const el = cardRef.current;
        if (!el) return;

        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const mx = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
        const my = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
        const nx = (mx / 100) * 2 - 1;
        const ny = (my / 100) * 2 - 1;
        const rx = -ny * maxTilt;
        const ry = nx * maxTilt;

        cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(() => {
            el.dataset.tiltActive = 'true';
            el.style.setProperty('--mx', `${mx.toFixed(1)}%`);
            el.style.setProperty('--my', `${my.toFixed(1)}%`);
            el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
            el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
        });
    }

    function handlePointerReset() {
        const el = cardRef.current;
        if (!el) return;

        cancelAnimationFrame(rafRef.current);
        el.dataset.tiltActive = 'false';
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
    }

    return (
        <article
            ref={cardRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerReset}
            onPointerCancel={handlePointerReset}
            className={className}
        >
            {children}
        </article>
    );
}

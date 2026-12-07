import { type PointerEvent, type ReactNode, useEffect, useRef } from 'react';

interface MagneticButtonProps {
    children: ReactNode;
    className?: string;
    maxOffset?: number;
}

export default function MagneticButton({ children, className = '', maxOffset = 5 }: MagneticButtonProps) {
    const wrapperRef = useRef<HTMLSpanElement>(null);
    const enabledRef = useRef(false);
    const rafRef = useRef(0);

    useEffect(() => {
        const finePointerQuery = window.matchMedia('(pointer: fine)');
        const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

        function syncEnabled() {
            const enabled = finePointerQuery.matches && !reducedMotionQuery.matches;
            enabledRef.current = enabled;

            if (!enabled && wrapperRef.current) {
                cancelAnimationFrame(rafRef.current);
                wrapperRef.current.dataset.magneticActive = 'false';
                wrapperRef.current.style.transform = '';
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

    function handlePointerMove(event: PointerEvent<HTMLSpanElement>) {
        if (!enabledRef.current || event.pointerType !== 'mouse') return;

        const el = wrapperRef.current;
        if (!el) return;

        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        const offsetX = Math.max(-1, Math.min(1, relX)) * maxOffset;
        const offsetY = Math.max(-1, Math.min(1, relY)) * maxOffset;

        cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(() => {
            el.dataset.magneticActive = 'true';
            el.style.transform = `translate3d(${offsetX.toFixed(2)}px, ${offsetY.toFixed(2)}px, 0)`;
        });
    }

    function resetOffset() {
        const el = wrapperRef.current;
        if (!el) return;

        cancelAnimationFrame(rafRef.current);
        el.dataset.magneticActive = 'false';
        el.style.transform = 'translate3d(0, 0, 0)';
    }

    return (
        <span
            ref={wrapperRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={resetOffset}
            onPointerCancel={resetOffset}
            className={`magnetic-target ${className}`.trim()}
        >
            {children}
        </span>
    );
}

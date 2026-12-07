import type { PointerEvent } from 'react';

export function handleSpotlightMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const mx = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
    const my = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
    el.dataset.spotlightActive = 'true';
    el.style.setProperty('--mx', `${mx.toFixed(1)}%`);
    el.style.setProperty('--my', `${my.toFixed(1)}%`);
}

export function handleSpotlightLeave(event: PointerEvent<HTMLElement>) {
    event.currentTarget.dataset.spotlightActive = 'false';
}

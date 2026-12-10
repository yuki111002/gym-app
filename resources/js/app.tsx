import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';

import FlashToaster from '@/components/FlashToaster';
import type { SharedProps } from '@/types/auth';

void createInertiaApp<SharedProps>({
    serverHead: true,
    progress: {
        delay: 100,
        color: '#f97316',
        showSpinner: false,
    },
    withApp: (app, { page }) => (
        <>
            {app}
            <FlashToaster initialFlash={page.props.flash ?? null} />
        </>
    ),
});

if (import.meta.env.DEV && typeof document !== 'undefined') {
    document.addEventListener('laravel:restarted', (event) => {
        event.preventDefault();
        router.reload();
    });
}

import '../css/app.css';

import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { route as routeFn } from 'ziggy-js';
import { ThemeProvider } from './components/theme-provider';

declare global {
    const route: typeof routeFn;
}

const initialPage = typeof document !== 'undefined'
    ? (() => {
        try {
            const el = document.getElementById('app');
            if (el?.dataset?.page) {
                return JSON.parse(el.dataset.page) as { props?: { name?: string } };
            }
        } catch {
            // ignore
        }
        return null;
    })()
    : null;

createInertiaApp({
    title: (title) => {
        const appName = (router as { page?: { props?: { name?: string } } }).page?.props?.name
            || initialPage?.props?.name
            || import.meta.env.VITE_APP_NAME
            || 'Laravel';
        return title ? `${title} - ${appName}` : appName;
    },
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <ThemeProvider defaultTheme="system" storageKey="appearance">
                <App {...props} />
            </ThemeProvider>,
        );
    },
    progress: {
        color: '#4B5563',
    },
});

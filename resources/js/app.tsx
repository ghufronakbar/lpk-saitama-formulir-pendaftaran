import { createInertiaApp } from '@inertiajs/react';
import { lazy, Suspense } from 'react';
import { initializeTheme } from '@/hooks/use-appearance';
import AuthLayout from '@/layouts/auth-layout';

const appName =
    import.meta.env.VITE_APP_NAME || 'Pendaftaran IM Japan - LPK Saitama';

// Layout area admin (sidebar, dropdown, tooltip, toast) dimuat terpisah supaya
// halaman publik & formulir tidak ikut mengunduhnya.
const AppLayout = lazy(() => import('@/layouts/app-layout'));
const SettingsLayout = lazy(() => import('@/layouts/settings/layout'));

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name.startsWith('landing/'):
            case name.startsWith('form/'):
                return null;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return <Suspense fallback={null}>{app}</Suspense>;
    },
    progress: {
        color: '#FAEF1B',
    },
});

initializeTheme();

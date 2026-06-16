import type { Appearance } from '@/components/theme-provider';
import { useTheme } from '@/components/theme-provider';

export { type Appearance };

export function initializeTheme() {
    const saved = localStorage.getItem('appearance') as Appearance | null;
    const theme = saved || 'system';
    const root = document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        root.classList.add(prefersDark ? 'dark' : 'light');
    } else {
        root.classList.add(theme);
    }
}

export function useAppearance() {
    const { theme, setTheme } = useTheme();

    return {
        appearance: theme as Appearance,
        updateAppearance: setTheme,
    };
}

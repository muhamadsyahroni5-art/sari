import { usePage } from '@inertiajs/react';
import { type SharedData } from '@/types';
import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    const { name, appLogo } = usePage<SharedData>().props as SharedData & { appLogo?: string };

    return (
        <>
            <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg shadow-sm">
                {appLogo ? (
                    <img src={appLogo} alt={name} className="size-6 object-contain" />
                ) : (
                    <AppLogoIcon className="size-5 fill-current text-white" />
                )}
            </div>
            <div className="ml-1.5 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-none font-semibold tracking-tight text-white">{name}</span>
            </div>
        </>
    );
}

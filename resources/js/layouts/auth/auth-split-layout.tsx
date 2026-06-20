import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';

interface AuthLayoutProps {
    children: React.ReactNode;
    title?: string;
    description?: string;
}

export default function AuthSplitLayout({ children, title, description }: AuthLayoutProps) {
    const { name, appLogo } = usePage<SharedData>().props as SharedData & { appLogo?: string };

    return (
        <div className="bg-background flex min-h-dvh flex-col lg:flex-row">
            {/* Left Panel - Branding */}
            <div className="bg-muted/40 hidden w-full flex-col items-center justify-center border-r p-10 lg:flex lg:w-[70%]">
                <div className="mx-auto flex max-w-md flex-col items-center text-center">
                    {appLogo ? (
                        <img src={appLogo} alt={name} className="mb-6 h-36 w-auto object-contain" />
                    ) : (
                        <div className="mb-6 flex size-20 items-center justify-center">
                            <AppLogoIcon className="size-16 fill-current text-primary" />
                        </div>
                    )}
                    <h1 className="text-foreground whitespace-nowrap text-base font-bold tracking-wider">
                        KANTOR KEMENTERIAN AGAMA KABUPATEN LEBAK
                    </h1>
                   
                </div>
            </div>

            {/* Right Panel - Form */}
            <div className="flex w-full items-center justify-center bg-background p-4 lg:w-[30%] lg:p-8">
                <div className="mx-auto flex w-full flex-col justify-center sm:w-[420px]">
                    <div className="card no-inset no-ring border-ld rounded-lg border bg-card p-8 shadow-none">
                        <div className="flex flex-col items-center gap-3 text-center sm:items-center sm:text-center">
                            <Link href={route('login')} className="flex items-center justify-center lg:hidden">
                                {appLogo ? (
                                    <img src={appLogo} alt={name} className="mb-2 h-12 w-auto object-contain" />
                                ) : (
                                    <div className="mb-2 flex size-10 items-center justify-center">
                                        <AppLogoIcon className="size-8 fill-current text-primary" />
                                    </div>
                                )}
                            </Link>
                            <h1 className="card-title text-lg">{title}</h1>
                            {description && (
                                <p className="text-muted-foreground text-sm">{description}</p>
                            )}
                        </div>
                        <div className="mt-6">{children}</div>
                    </div>
                </div>
            </div>
        </div>
    );
}

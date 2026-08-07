import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';

interface AuthLayoutProps {
    children: React.ReactNode;
    title?: string;
    description?: string;
}

export default function AuthSplitLayout({ children, title, description }: AuthLayoutProps) {
    const { name, appLogo, quote } = usePage<SharedData>().props as SharedData & {
        appLogo?: string;
        quote?: { message?: string; author?: string };
    };

    return (
        <div className="bg-background relative flex min-h-dvh flex-col overflow-hidden lg:flex-row">
            {/* Decorative background blobs */}
            <div
                aria-hidden
                className="from-primary/20 via-primary/5 pointer-events-none absolute -top-40 -left-40 size-[36rem] rounded-full bg-gradient-to-br to-transparent blur-3xl"
            />
            <div
                aria-hidden
                className="pointer-events-none absolute -bottom-40 -right-40 size-[30rem] rounded-full bg-gradient-to-tl from-sky-200/30 to-transparent blur-3xl dark:from-sky-900/20"
            />

            {/* Left Panel - Branding */}
            <div className="relative hidden w-full flex-col items-center justify-center p-10 lg:flex lg:w-1/2">
                <div className="mx-auto flex w-full max-w-md flex-col items-center text-center">
                    {appLogo ? (
                        <img src={appLogo} alt={name} className="mb-8 h-32 w-auto object-contain drop-shadow-sm" />
                    ) : (
                        <div className="bg-primary/10 mb-8 flex size-20 items-center justify-center rounded-2xl">
                            <AppLogoIcon className="size-12 fill-current text-primary" />
                        </div>
                    )}
                    <p className="text-muted-foreground mb-3 text-sm font-medium tracking-wide">SISTEM INFORMASI ARSIP</p>
                    <h1 className="text-foreground mt-3 whitespace-nowrap text-2xl font-bold tracking-wide">
                        KANTOR KEMENTERIAN AGAMA KABUPATEN LEBAK
                    </h1>
                    <p className="text-muted-foreground mt-4 max-w-sm text-sm leading-relaxed">
                        Kelola arsip surat secara digital &amp; rapi dalam satu sistem yang aman dan mudah diakses.
                    </p>
                </div>
            </div>

            {/* Right Panel - Form */}
            <div className="bg-background/80 relative flex w-full items-center justify-center p-4 backdrop-blur-sm lg:w-1/2 lg:p-10">
                <div className="mx-auto flex w-full flex-col justify-center sm:max-w-[440px]">
                    <div className="relative rounded-2xl border border-ld bg-card/70 shadow-xl shadow-black/5 backdrop-blur-md dark:shadow-black/20">
                        <div className="flex flex-col items-center gap-3 border-ld border-b px-8 pt-8 pb-4 text-center lg:border-b-0 lg:rounded-t-2xl">
                            <img
                                src="/logo-kemenag1.png"
                                alt="Logo Kemenag"
                                className="mb-1 h-16 w-auto object-contain"
                            />
                            <div>
                                <h1 className="text-foreground text-xl font-semibold">{title}</h1>
                                {description && <p className="text-muted-foreground mt-1 text-sm">{description}</p>}
                            </div>
                        </div>
                        <div className="px-8 pt-3 pb-7">{children}</div>
                        <p className="text-muted-foreground px-8 pb-6 text-center text-xs">
                            Kantor Kementerian Agama Kabupaten Lebak &copy; {new Date().getFullYear()}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
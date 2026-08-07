import { AppHeader } from '@/components/app-header';
import { AppSidebar } from '@/components/app-sidebar';

export default function AppSidebarLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-screen w-full">
            <div className="page-wrapper flex w-full">
                <div className="hidden xl:block print:hidden">
                    <AppSidebar />
                </div>
                <div className="body-wrapper bg-background w-full">
                    <div className="print:hidden">
                        <AppHeader />
                    </div>
                    <div className="container mx-auto px-6 pt-30 pb-6 print:max-w-none print:p-0">
                        <main className="grow">{children}</main>
                    </div>
                </div>
            </div>
        </div>
    );
}

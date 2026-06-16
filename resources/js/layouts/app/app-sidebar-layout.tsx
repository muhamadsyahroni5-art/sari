import { AppSidebar } from '@/components/app-sidebar';
import { AppHeader } from '@/components/app-header';
import { type BreadcrumbItem } from '@/types';

export default function AppSidebarLayout({ children, breadcrumbs = [] }: { children: React.ReactNode; breadcrumbs?: BreadcrumbItem[] }) {
    return (
        <div className="flex w-full min-h-screen">
            <div className="page-wrapper flex w-full">
                <div className="xl:block hidden">
                    <AppSidebar />
                </div>
                <div className="body-wrapper w-full bg-background">
                    <AppHeader />
                    <div className="container mx-auto px-6 pt-30 pb-6">
                        <main className="grow">
                            {children}
                        </main>
                    </div>
                </div>
            </div>
        </div>
    );
}

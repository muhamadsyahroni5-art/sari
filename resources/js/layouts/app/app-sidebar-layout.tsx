import { AppHeader } from '@/components/app-header';
import { AppSidebar } from '@/components/app-sidebar';
import { type BreadcrumbItem } from '@/types';

export default function AppSidebarLayout({ children, breadcrumbs = [] }: { children: React.ReactNode; breadcrumbs?: BreadcrumbItem[] }) {
    return (
        <div className="flex min-h-screen w-full">
            <div className="page-wrapper flex w-full">
                <div className="hidden xl:block">
                    <AppSidebar />
                </div>
                <div className="body-wrapper bg-background w-full">
                    <AppHeader />
                    <div className="container mx-auto px-6 pt-30 pb-6">
                        <main className="grow">{children}</main>
                    </div>
                </div>
            </div>
        </div>
    );
}

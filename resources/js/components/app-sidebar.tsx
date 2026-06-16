import { AMSidebar, AMMenu, AMMenuItem, AMSubmenu } from 'tailwind-sidebar';
import 'tailwind-sidebar/styles.css';
import { useTheme } from '@/components/theme-provider';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Icon } from '@iconify/react';
import SimpleBar from 'simplebar-react';
import 'simplebar-react/dist/simplebar.min.css';

interface SidebarItem {
    title: string;
    url?: string;
    icon: string;
    perm?: string;
    perms?: string[];
    children?: SidebarItem[];
    heading?: string;
    exact?: boolean;
}

function hasPermission(permissions: string[] | undefined, item: SidebarItem): boolean {
    if (!item.perm && !item.perms) return true;
    if (!permissions) return false;
    if (item.perm && permissions.includes(item.perm)) return true;
    if (item.perms && item.perms.some(p => permissions.includes(p))) return true;
    return false;
}

export function AppSidebar({ onClose }: { onClose?: () => void }) {
    const { auth } = usePage<SharedData>().props;
    const page = usePage();
    const permissions = auth.permissions ?? [];
    const { theme } = useTheme();
    const sidebarMode = theme === 'light' || theme === 'dark' ? theme : undefined;

    function isActive(url: string, exact?: boolean): boolean {
        if (page.url === url) return true;
        if (exact) return false;
        return page.url.startsWith(url + '/');
    }

    function renderItems(items: SidebarItem[]) {
        return items
            .filter(item => hasPermission(permissions, item))
            .map(item => {
                if (item.heading) {
                    return (
                        <div className="mb-1" key={item.heading}>
                            <AMMenu
                                subHeading={item.heading}
                                ClassName="hide-menu leading-21 text-sidebar-foreground font-bold uppercase text-xs dark:text-sidebar-foreground"
                            />
                        </div>
                    );
                }

                if (item.children?.length) {
                    return (
                        <AMSubmenu
                            key={item.title}
                            icon={<Icon icon={item.icon} height={21} width={21} />}
                            title={item.title}
                            ClassName="mt-0.5 text-sidebar-foreground dark:text-sidebar-foreground"
                        >
                            {renderItems(item.children)}
                        </AMSubmenu>
                    );
                }

                return (
                    <div className="mt-0.5" key={item.title} onClick={onClose}>
                        <AMMenuItem
                            icon={<Icon icon={item.icon} height={21} width={21} />}
                            link={item.url}
                            isSelected={isActive(item.url!, item.exact)}
                            component={Link}
                        >
                            <span className="truncate flex-1">{item.title}</span>
                        </AMMenuItem>
                    </div>
                );
            });
    }

    const menuData: SidebarItem[] = [
        { heading: 'DASHBOARD' },
        { title: 'Dashboard Utama', url: '/admin/dashboard', icon: 'solar:widget-2-linear', perm: 'dashboard.view', exact: true },
        { title: 'Dashboard Pimpinan', url: '/admin/dashboard/pimpinan', icon: 'solar:user-check-linear', perm: 'dashboard.executive', exact: true },
        { title: 'Dashboard Arsip', url: '/admin/dashboard/arsip', icon: 'solar:archive-linear', perm: 'dashboard.analytics', exact: true },

        { heading: 'MASTER DATA' },
        { title: 'Unit Kerja', url: '/admin/units', icon: 'solar:buildings-linear', perm: 'units.view' },
        { title: 'Jabatan', url: '/admin/positions', icon: 'solar:users-group-rounded-linear', perm: 'positions.view' },
        { title: 'Klasifikasi Arsip', url: '/admin/classifications', icon: 'solar:book-bookmark-linear', perm: 'classifications.view' },
        { title: 'JRA', url: '/admin/retentions', icon: 'solar:document-text-linear', perm: 'retentions.view' },
        { title: 'SKKA', url: '/admin/security-levels', icon: 'solar:shield-linear', perm: 'security_levels.view' },
        { title: 'Tag Arsip', url: '/admin/tags', icon: 'solar:tag-linear', perm: 'units.view' },
        { title: 'Lokasi Penyimpanan', url: '/admin/storage-locations', icon: 'solar:map-point-linear', perm: 'units.view' },

        { heading: 'ARSIP DINAMIS' },
        { title: 'Semua Arsip', url: '/admin/archives', icon: 'solar:archive-linear', perm: 'archives.view', exact: true },
        { title: 'Arsip Aktif', url: '/admin/archives/aktif', icon: 'solar:notebook-linear', perm: 'archives.view' },
        { title: 'Arsip Inaktif', url: '/admin/archives/inaktif', icon: 'solar:folder-linear', perm: 'archives.view' },

        { heading: 'ALIH MEDIA' },
        { title: 'Registrasi', url: '/admin/digitizations', icon: 'solar:monitor-linear', perm: 'digitizations.view' },
        { title: 'OCR Results', url: '/admin/ocr-results', icon: 'solar:scanner-linear', perm: 'ocr.view' },

        { heading: 'SURAT MENYURAT' },
        { title: 'Surat Masuk', url: '/admin/incoming-letters', icon: 'solar:letter-linear', perm: 'incoming_letters.view' },
        { title: 'Surat Keluar', url: '/admin/outgoing-letters', icon: 'solar:send-square-linear', perm: 'outgoing_letters.view' },
        { title: 'Disposisi', url: '/admin/dispositions', icon: 'solar:notes-linear', perm: 'dispositions.view' },

        { heading: 'PEMINJAMAN' },
        { title: 'Peminjaman Arsip', url: '/admin/borrows', icon: 'solar:book-linear', perm: 'borrows.view' },

        { heading: 'PENYUSUTAN' },
        { title: 'Usulan Penyusutan', url: '/admin/disposals', icon: 'solar:trash-bin-trash-linear', perm: 'disposals.view' },

        { heading: 'LAPORAN & EXPORT' },
        { title: 'Arsip', url: '/admin/reports/archives', icon: 'solar:document-linear', perm: 'reports.view' },
        { title: 'Alih Media', url: '/admin/reports/digitizations', icon: 'solar:monitor-linear', perm: 'reports.view' },
        { title: 'Peminjaman', url: '/admin/reports/borrowings', icon: 'solar:book-linear', perm: 'reports.view' },
        { title: 'Penyusutan', url: '/admin/reports/disposals', icon: 'solar:trash-bin-trash-linear', perm: 'reports.view' },
        { title: 'Export PDF', url: '/admin/reports/export-pdf', icon: 'solar:file-text-linear', perm: 'reports.export_pdf' },
        { title: 'Export Excel', url: '/admin/reports/export-excel', icon: 'solar:export-linear', perm: 'reports.export_excel' },

        { heading: 'SISTEM' },
        { title: 'User', url: '/admin/users', icon: 'solar:users-group-rounded-linear', perm: 'users.view' },
        { title: 'Role', url: '/admin/roles', icon: 'solar:shield-check-linear', perm: 'roles.view' },
        { title: 'Notifikasi', url: '/admin/notifications', icon: 'solar:bell-linear', perm: 'notifications.view' },
        { title: 'Audit Trail', url: '/admin/audit-logs', icon: 'solar:clock-circle-linear', perm: 'audit_logs.view' },
        { title: 'Aktivitas User', url: '/admin/monitoring/activities', icon: 'solar:user-heart-linear', perm: 'audit_logs.view' },
        { title: 'Riwayat Login', url: '/admin/monitoring/login-history', icon: 'solar:login-2-linear', perm: 'settings.view' },
        { title: 'Pengaturan', url: '/admin/settings', icon: 'solar:settings-linear', perm: 'settings.view' },
    ];

    return (
        <AMSidebar
            collapsible="none"
            animation={true}
            showProfile={false}
            width="270px"
            showTrigger={false}
            mode={sidebarMode}
            className="fixed left-0 top-0 border border-border dark:border-border bg-sidebar dark:bg-sidebar z-10 h-screen"
        >
            <div className="min-h-[50px] overflow-hidden flex w-[253px] whitespace-nowrap line-clamp-1 py-2 overflow-ellipsis justify-start px-6 items-center">
                <Link href="/" className="w-[40px] flex overflow-visible" style={{ textDecoration: 'none' }}>
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                            <span className="text-white font-bold text-sm">S</span>
                        </div>
                        <span className="text-sidebar-foreground font-bold text-lg">SIADI</span>
                    </div>
                </Link>
            </div>

            <SimpleBar className="h-[calc(100vh-100px)]">
                <div className="px-6">
                    {renderItems(menuData)}
                </div>
            </SimpleBar>
        </AMSidebar>
    );
}

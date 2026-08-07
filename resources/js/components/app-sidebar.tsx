import { useTheme } from '@/components/theme-provider';
import { type SharedData } from '@/types';
import { Icon } from '@iconify/react';
import { Link, usePage } from '@inertiajs/react';
import { memo, useCallback } from 'react';
import SimpleBar from 'simplebar-react';
import 'simplebar-react/dist/simplebar.min.css';
import { AMMenu, AMMenuItem, AMSidebar, AMSubmenu } from 'tailwind-sidebar';
import 'tailwind-sidebar/styles.css';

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

const menuData: SidebarItem[] = [
    { heading: 'DASHBOARD' },
    { title: 'Dashboard Utama', url: '/admin/dashboard', icon: 'solar:widget-2-linear', perm: 'dashboard.view', exact: true },
    { title: 'Dashboard Pimpinan', url: '/admin/dashboard/pimpinan', icon: 'solar:user-check-linear', perm: 'dashboard.executive', exact: true },
    { title: 'Dashboard Arsip', url: '/admin/dashboard/arsip', icon: 'solar:archive-linear', perm: 'dashboard.analytics', exact: true },

    { heading: 'ARSIP DINAMIS' },
    { title: 'Semua Arsip', url: '/admin/archives', icon: 'solar:archive-linear', perm: 'archives.view', exact: true },
    { title: 'Arsip Aktif', url: '/admin/archives/aktif', icon: 'solar:notebook-linear', perm: 'archives.view' },
    { title: 'Arsip Inaktif', url: '/admin/archives/inaktif', icon: 'solar:folder-linear', perm: 'archives.view' },

    { heading: 'KMA 609 TAHUN 2024' },
    { title: 'Arsip Vital', url: '/admin/vital-archives', icon: 'solar:shield-star-linear', perm: 'vital_archives.view' },
    { title: '  Persetujuan', url: '/admin/vital-archives/edit-requests', icon: 'solar:pen-new-square-linear', perm: 'vital_archives.export' },
    { title: 'Arsip Terjaga', url: '/admin/guarded-archives', icon: 'solar:lock-linear', perm: 'guarded_archives.view' },

    { heading: 'ALIH MEDIA' },
    { title: 'Registrasi', url: '/admin/digitizations', icon: 'solar:monitor-linear', perm: 'digitizations.view' },
    { title: 'OCR Results', url: '/admin/ocr-results', icon: 'solar:scanner-linear', perm: 'ocr.view' },

    { heading: 'SURAT MENYURAT' },
    { title: 'Dashboard Surat', url: '/admin/dashboard/surat', icon: 'solar:chart-square-linear', perm: 'incoming_letters.view', exact: true },
    { title: 'Surat Masuk', url: '/admin/incoming-letters', icon: 'solar:letter-linear', perm: 'incoming_letters.view' },
    { title: 'Surat Keluar', url: '/admin/outgoing-letters', icon: 'solar:send-square-linear', perm: 'outgoing_letters.view' },
    { title: 'Disposisi', url: '/admin/dispositions', icon: 'solar:notes-linear', perm: 'dispositions.view' },
    { title: 'Agenda Surat Masuk', url: '/admin/agenda/surat-masuk', icon: 'solar:book-bookmark-linear', perm: 'incoming_letters.view' },
    { title: 'Agenda Surat Keluar', url: '/admin/agenda/surat-keluar', icon: 'solar:notebook-linear', perm: 'outgoing_letters.view' },

    { heading: 'PEMINJAMAN & PENYUSUTAN' },
    { title: 'Peminjaman Arsip', url: '/admin/borrows', icon: 'solar:book-linear', perm: 'borrows.view' },
    { title: 'Usulan Penyusutan', url: '/admin/disposals', icon: 'solar:trash-bin-trash-linear', perm: 'disposals.view' },

    { heading: 'LAPORAN & EXPORT' },
    { title: 'Dashboard Laporan', url: '/admin/reports', icon: 'solar:chart-2-linear', perm: 'reports.view', exact: true },
    { title: 'Generate Laporan', url: '/admin/reports/generate', icon: 'solar:file-text-linear', perm: 'reports.export_pdf' },

    { heading: 'MASTER DATA' },
    { title: 'Unit Kerja', url: '/admin/units', icon: 'solar:buildings-linear', perm: 'units.view' },
    { title: 'Jabatan', url: '/admin/positions', icon: 'solar:users-group-rounded-linear', perm: 'positions.view' },
    { title: 'Klasifikasi Arsip', url: '/admin/classifications', icon: 'solar:book-bookmark-linear', perm: 'classifications.view' },
    { title: 'JRA', url: '/admin/retentions', icon: 'solar:document-text-linear', perm: 'retentions.view' },
    { title: 'Import JRA', url: '/admin/retentions/import', icon: 'solar:upload-linear', perm: 'retentions.create' },
    { title: 'SKKA', url: '/admin/security-levels', icon: 'solar:shield-linear', perm: 'security_levels.view' },
    { title: 'Tag Arsip', url: '/admin/tags', icon: 'solar:tag-linear', perm: 'tags.view' },
    { title: 'Lokasi Penyimpanan', url: '/admin/storage-locations', icon: 'solar:map-point-linear', perm: 'storage_locations.view' },

    { heading: 'MONITORING' },
    { title: 'Aktivitas User', url: '/admin/monitoring/activities', icon: 'solar:clipboard-list-linear', perm: 'monitoring.view' },
    { title: 'Riwayat Login', url: '/admin/monitoring/login-history', icon: 'solar:login-3-linear', perm: 'login_history.view' },
    { title: 'Audit Trail', url: '/admin/audit-logs', icon: 'solar:clock-circle-linear', perm: 'audit_logs.view' },

    { heading: 'SISTEM' },
    { title: 'User', url: '/admin/users', icon: 'solar:users-group-rounded-linear', perm: 'users.view' },
    { title: 'Role', url: '/admin/roles', icon: 'solar:shield-check-linear', perm: 'roles.view' },

    { title: 'Pengaturan', url: '/admin/settings', icon: 'solar:settings-linear', perm: 'settings.view' },
];

function hasPermission(permissions: string[] | undefined, item: SidebarItem): boolean {
    if (!item.perm && !item.perms) return true;
    if (!permissions) return false;
    if (item.perm && permissions.includes(item.perm)) return true;
    if (item.perms && item.perms.some((p) => permissions.includes(p))) return true;
    return false;
}

export const AppSidebar = memo(function AppSidebar({ onClose }: { onClose?: () => void }) {
    const { auth, appLogo, name } = usePage<SharedData>().props;
    const page = usePage();
    const permissions = auth.permissions ?? [];
    const { theme } = useTheme();
    const sidebarMode = theme === 'light' || theme === 'dark' ? theme : undefined;

    const isActive = useCallback(
        (url: string, exact?: boolean): boolean => {
            if (page.url === url) return true;
            if (exact) return false;
            if (page.url.startsWith(url + '/')) {
                return !menuData.some((item) => item.url && item.url !== url && page.url === item.url);
            }
            return false;
        },
        [page.url],
    );

    const renderItems = useCallback(
        (items: SidebarItem[]) => {
            const visible = items.filter((item) => hasPermission(permissions, item));
            const visibleHeadings = new Set<string>();
            let currentHeading: string | null = null;

            for (const item of items) {
                if (item.heading) {
                    currentHeading = item.heading;
                } else if (currentHeading && hasPermission(permissions, item)) {
                    visibleHeadings.add(currentHeading);
                }
            }

            return visible
                .map((item) => {
                    if (item.heading) {
                        if (!visibleHeadings.has(item.heading)) return null;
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
                                <span className="flex-1 truncate">{item.title}</span>
                            </AMMenuItem>
                        </div>
                    );
                })
                .filter(Boolean);
        },
        [permissions, onClose],
    );

    return (
        <AMSidebar
            collapsible="none"
            animation={true}
            showProfile={false}
            width="270px"
            showTrigger={false}
            mode={sidebarMode}
            className="border-border dark:border-border bg-sidebar dark:bg-sidebar fixed top-0 left-0 z-10 h-screen border"
        >
            <div className="line-clamp-1 flex min-h-[50px] w-[253px] items-center justify-start overflow-hidden px-6 py-2 overflow-ellipsis whitespace-nowrap">
                <Link href="/" className="flex overflow-visible" style={{ textDecoration: 'none' }}>
                    <div className="flex items-center gap-2">
                        {appLogo ? (
                            <img src={appLogo} alt={name} className="h-9 w-auto" />
                        ) : (
                            <>
                                <div className="bg-primary flex h-8 w-8 items-center justify-center rounded-lg">
                                    <span className="text-sm font-bold text-white">{name.charAt(0)}</span>
                                </div>
                                <span className="text-sidebar-foreground text-lg font-bold">{name}</span>
                            </>
                        )}
                    </div>
                </Link>
            </div>

            <SimpleBar className="h-[calc(100vh-100px)]">
                <div className="px-6">{renderItems(menuData)}</div>
            </SimpleBar>
        </AMSidebar>
    );
});

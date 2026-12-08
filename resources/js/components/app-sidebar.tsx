import { useTheme } from '@/components/theme-provider';
import { type SharedData } from '@/types';
import { Icon } from '@iconify/react';
import { Link, usePage } from '@inertiajs/react';
import { memo, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import SimpleBar from 'simplebar-react';
import 'simplebar-react/dist/simplebar.min.css';
import { AMMenuItem, AMSidebar } from 'tailwind-sidebar';
import 'tailwind-sidebar/styles.css';

interface SidebarItem {
    title?: string;
    url?: string;
    icon?: string;
    perm?: string;
    perms?: string[];
    heading?: string;
    exact?: boolean;
}

const menuData: SidebarItem[] = [
    { heading: 'DASHBOARD' },
    { title: 'Dashboard Utama', url: '/admin/dashboard', icon: 'solar:widget-2-linear', perm: 'dashboard.view', exact: true },
    { title: 'Dashboard Pimpinan', url: '/admin/dashboard/pimpinan', icon: 'solar:user-check-linear', perm: 'dashboard.executive', exact: true },
    { title: 'Dashboard Arsip', url: '/admin/dashboard/arsip', icon: 'solar:archive-linear', perm: 'dashboard.analytics', exact: true },
    { title: 'Dashboard Surat', url: '/admin/dashboard/surat', icon: 'solar:chart-square-linear', perm: 'incoming_letters.view', exact: true },

    { heading: 'ARSIP' },
    { title: 'Daftar Arsip', url: '/admin/archives', icon: 'solar:archive-linear', perm: 'archives.view' },
    { title: 'Daftar Berkas', url: '/admin/berkas', icon: 'solar:folder-with-files-linear', perm: 'archives.view', exact: true },
    { title: 'Isi Berkas', url: '/admin/berkas/items', icon: 'solar:document-add-linear', perm: 'archives.view' },
    { title: 'Pemindahan Inaktif', url: '/admin/inaktif-transfers', icon: 'solar:transfer-horizontal-linear', perm: 'archives.view' },
    { title: 'Peminjaman Arsip', url: '/admin/borrows', icon: 'solar:book-linear', perm: 'borrows.view' },
    { title: 'Usulan Penyusutan', url: '/admin/disposals', icon: 'solar:trash-bin-trash-linear', perm: 'disposals.view' },

    { heading: 'ARSIP VITAL & TERJAGA' },
    { title: 'Arsip Vital', url: '/admin/vital-archives', icon: 'solar:shield-star-linear', perm: 'vital_archives.view' },
    { title: 'Persetujuan Vital', url: '/admin/vital-archives/edit-requests', icon: 'solar:pen-new-square-linear', perm: 'vital_archives.export' },
    { title: 'Arsip Terjaga', url: '/admin/guarded-archives', icon: 'solar:lock-linear', perm: 'guarded_archives.view' },

    { heading: 'ALIH MEDIA' },
    { title: 'Registrasi Alih Media', url: '/admin/digitizations', icon: 'solar:monitor-linear', perm: 'digitizations.view' },
    { title: 'Hasil OCR', url: '/admin/ocr-results', icon: 'solar:scanner-linear', perm: 'ocr.view' },

    { heading: 'SURAT MENYURAT' },
    { title: 'Surat Masuk', url: '/admin/incoming-letters', icon: 'solar:letter-linear', perm: 'incoming_letters.view' },
    { title: 'Surat Keluar', url: '/admin/outgoing-letters', icon: 'solar:send-square-linear', perm: 'outgoing_letters.view' },
    { title: 'Disposisi', url: '/admin/dispositions', icon: 'solar:notes-linear', perm: 'dispositions.view' },
    { title: 'Agenda Surat Masuk', url: '/admin/agenda/surat-masuk', icon: 'solar:book-bookmark-linear', perm: 'incoming_letters.view' },
    { title: 'Agenda Surat Keluar', url: '/admin/agenda/surat-keluar', icon: 'solar:notebook-linear', perm: 'outgoing_letters.view' },

    { heading: 'LAPORAN' },
    { title: 'Dashboard Laporan', url: '/admin/reports', icon: 'solar:chart-2-linear', perm: 'reports.view' },
    { title: 'Buat Laporan', url: '/admin/reports/generate', icon: 'solar:file-text-linear', perm: 'reports.view' },
    { title: 'Laporan Tersimpan', url: '/admin/reports/saved', icon: 'solar:folder-check-linear', perm: 'reports.view' },
    { title: 'Jadwal Laporan', url: '/admin/reports/schedules', icon: 'solar:calendar-linear', perm: 'reports.view' },
    { title: 'Template Laporan', url: '/admin/reports/templates', icon: 'solar:document-text-linear', perm: 'reports.view' },

    { heading: 'MASTER DATA' },
    { title: 'Unit Kerja', url: '/admin/units', icon: 'solar:buildings-linear', perm: 'units.view' },
    { title: 'Jabatan', url: '/admin/positions', icon: 'solar:users-group-rounded-linear', perm: 'positions.view' },
    { title: 'Klasifikasi Arsip', url: '/admin/classifications', icon: 'solar:book-bookmark-linear', perm: 'classifications.view' },
    { title: 'Jadwal Retensi (JRA)', url: '/admin/retentions', icon: 'solar:document-text-linear', perm: 'retentions.view' },
    { title: 'Klasifikasi Keamanan', url: '/admin/security-levels', icon: 'solar:shield-linear', perm: 'security_levels.view' },
    { title: 'Tag Arsip', url: '/admin/tags', icon: 'solar:tag-linear', perm: 'tags.view' },
    { title: 'Lokasi Penyimpanan', url: '/admin/storage-locations', icon: 'solar:map-point-linear', perm: 'storage_locations.view' },

    { heading: 'MONITORING' },
    { title: 'Aktivitas User', url: '/admin/monitoring/activities', icon: 'solar:clipboard-list-linear', perm: 'monitoring.view' },
    { title: 'Riwayat Login', url: '/admin/monitoring/login-history', icon: 'solar:login-3-linear', perm: 'login_history.view' },
    { title: 'Audit Trail', url: '/admin/audit-logs', icon: 'solar:clock-circle-linear', perm: 'audit_logs.view' },

    { heading: 'SISTEM' },
    { title: 'Pengguna', url: '/admin/users', icon: 'solar:users-group-rounded-linear', perm: 'users.view' },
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

interface SidebarSection {
    title: string;
    items: SidebarItem[];
}

function buildSections(items: SidebarItem[]): SidebarSection[] {
    const sections: SidebarSection[] = [];

    for (const item of items) {
        if (item.heading) {
            sections.push({ title: item.heading, items: [] });
        } else if (sections.length > 0) {
            sections[sections.length - 1].items.push(item);
        }
    }

    return sections;
}

const groupOpenState = new Map<string, boolean>();

function SidebarGroup({
    title,
    items,
    renderItems,
    defaultOpen = false,
}: {
    title: string;
    items: SidebarItem[];
    renderItems: (items: SidebarItem[]) => ReactNode;
    defaultOpen?: boolean;
}) {
    const [open, setOpen] = useState(() => groupOpenState.get(title) ?? defaultOpen);

    // Buka grup yang memuat halaman aktif agar pengguna tidak mencari menu yang tersembunyi.
    useEffect(() => {
        if (defaultOpen) {
            setOpen(true);
        }
    }, [defaultOpen]);

    const toggle = () => {
        setOpen((value) => {
            groupOpenState.set(title, !value);

            return !value;
        });
    };

    return (
        <div className="mt-0.5">
            <button
                type="button"
                onClick={toggle}
                className="hide-menu text-sidebar-foreground hover:bg-sidebar-accent flex w-full items-center justify-between rounded-md px-2 py-2 text-xs font-bold tracking-wider uppercase transition-colors"
            >
                <span className="flex-1 truncate text-left">{title}</span>
                <Icon icon={open ? 'solar:alt-arrow-up-linear' : 'solar:alt-arrow-down-linear'} height={16} width={16} />
            </button>
            {open && <div className="border-border mt-1 ml-1 border-l pl-2">{renderItems(items)}</div>}
        </div>
    );
}

export const AppSidebar = memo(function AppSidebar({ onClose }: { onClose?: () => void }) {
    const { auth, appLogo, name } = usePage<SharedData>().props;
    const page = usePage();
    const permissions = useMemo(() => auth.permissions ?? [], [auth.permissions]);
    const sections = useMemo(() => buildSections(menuData), []);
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
            return items
                .filter((item) => hasPermission(permissions, item))
                .map((item) => {
                    return (
                        <div className="mt-0.5" key={item.title} onClick={onClose}>
                            <AMMenuItem
                                icon={<Icon icon={item.icon!} height={21} width={21} />}
                                link={item.url}
                                isSelected={isActive(item.url!, item.exact)}
                                component={Link}
                            >
                                <span className="flex-1 truncate">{item.title}</span>
                            </AMMenuItem>
                        </div>
                    );
                });
        },
        [permissions, onClose, isActive],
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
                            <img src={String(appLogo)} alt={String(name)} className="h-9 w-auto" />
                        ) : (
                            <>
                                <div className="bg-primary flex h-8 w-8 items-center justify-center rounded-lg">
                                    <span className="text-sm font-bold text-white">{String(name).charAt(0)}</span>
                                </div>
                                <span className="text-sidebar-foreground text-lg font-bold">{name}</span>
                            </>
                        )}
                    </div>
                </Link>
            </div>

            <SimpleBar className="h-[calc(100vh-100px)]">
                <div className="px-6">
                    {sections.map((section) => {
                        const items = section.items.filter((item) => hasPermission(permissions, item));

                        if (items.length === 0) {
                            return null;
                        }

                        return (
                            <SidebarGroup
                                key={section.title}
                                title={section.title}
                                items={items}
                                renderItems={renderItems}
                                defaultOpen={items.some((item) => item.url && isActive(item.url, item.exact))}
                            />
                        );
                    })}
                </div>
            </SimpleBar>
        </AMSidebar>
    );
});

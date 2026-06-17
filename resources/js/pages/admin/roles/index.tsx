import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Pencil, Plus, Shield, Trash2, Users } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Administrasi', href: '/admin/roles' },
    { title: 'Role', href: '/admin/roles' },
];

interface Role {
    id: number;
    name: string;
    permissions_count: number;
    users_count?: number;
}

interface PaginatedRoles {
    data: Role[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface RoleStats {
    total_roles: number;
    total_permissions: number;
}

const statCards = [
    { key: 'total_roles' as const, label: 'Total Role', icon: 'solar:shield-keyhole-linear', bg: 'from-primary/20 to-primary/5', text: 'text-primary', border: 'border-primary/20' },
    { key: 'total_permissions' as const, label: 'Total Permission', icon: 'solar:key-linear', bg: 'from-info/20 to-info/5', text: 'text-info', border: 'border-info/20' },
];

export default function RolesIndex({ roles, stats }: { roles: PaginatedRoles; stats: RoleStats }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const [confirmRole, setConfirmRole] = useState<Role | null>(null);

    function destroy(role: Role) {
        setConfirmRole(role);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Role" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="card-title">Role</h1>
                        <p className="text-muted-foreground mt-1 text-xs">Kelola peran dan hak akses pengguna</p>
                    </div>
                    <Link
                        href="/admin/roles/create"
                        className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all"
                    >
                        <Plus className="size-4" />
                        Tambah Role
                    </Link>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="grid gap-[30px] sm:grid-cols-2">
                    {statCards.map((item) => (
                        <div
                            key={item.key}
                            className={`relative overflow-hidden border shadow-none ${item.border} bg-card group w-full cursor-default rounded-lg p-[30px] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md`}
                        >
                            <div className={`${item.bg} absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50`} />
                            <div className="relative z-10 flex items-center gap-4">
                                <span className={`flex size-12 items-center justify-center rounded-lg bg-gradient-to-br ${item.bg}`}>
                                    <Icon icon={item.icon} className={`size-6 ${item.text}`} />
                                </span>
                                <div className="group">
                                    <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{item.label}</p>
                                    <p className="mt-1 origin-left text-2xl font-bold tracking-tight transition-all duration-300 group-hover:scale-105">{stats[item.key]}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <CardBox>
                    {roles.data.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-ld border-b">
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Nama Role</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Permission</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Pengguna</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-ld divide-y">
                                    {roles.data.map((role) => (
                                        <tr key={role.id} className="hover:bg-muted/20 transition-colors">
                                            <td className="px-6 py-3.5">
                                                <div className="flex items-center gap-2.5">
                                                    <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary/20 to-primary/5">
                                                        <Shield className="text-primary size-4" />
                                                    </span>
                                                    <span className="font-medium capitalize">{role.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-3.5">
                                                <span className="inline-flex rounded-full bg-lightprimary px-2.5 py-0.5 text-xs font-medium text-primary">
                                                    {role.permissions_count}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3.5">
                                                <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                                                    <Users className="size-3.5" />
                                                    {role.users_count ?? 0}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3.5 text-right">
                                                <TooltipProvider>
                                                    <div className="inline-flex items-center gap-1">
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <Link
                                                                    href={`/admin/roles/${role.id}/edit`}
                                                                    className="hover:bg-lightprimary text-primary inline-flex size-8 items-center justify-center rounded-md text-xs font-medium"
                                                                >
                                                                    <Pencil className="size-4" />
                                                                </Link>
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                <p>Edit</p>
                                                            </TooltipContent>
                                                        </Tooltip>
                                                        {(role.users_count ?? 0) === 0 && (
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <button
                                                                        onClick={() => destroy(role)}
                                                                        className="hover:bg-error/10 text-error inline-flex size-8 items-center justify-center rounded-md text-xs font-medium"
                                                                    >
                                                                        <Trash2 className="size-4" />
                                                                    </button>
                                                                </TooltipTrigger>
                                                                <TooltipContent>
                                                                    <p>Hapus</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        )}
                                                    </div>
                                                </TooltipProvider>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="p-6">
                            <EmptyState
                                icon={Shield}
                                title="Belum ada data role"
                                description="Belum ada data role yang tersedia. Tambahkan role baru untuk memulai."
                                actionLabel="Tambah Role"
                                actionHref="/admin/roles/create"
                            />
                        </div>
                    )}
                </CardBox>

                {roles.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                            Menampilkan <span className="text-foreground font-medium">{roles.from}</span> —{' '}
                            <span className="text-foreground font-medium">{roles.to}</span> dari{' '}
                            <span className="text-foreground font-medium">{roles.total}</span>
                        </span>
                        <div className="flex gap-1">
                            {Array.from({ length: roles.last_page }, (_, i) => i + 1).map((page) => (
                                <Link
                                    key={page}
                                    href={`/admin/roles?page=${page}`}
                                    className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium transition-all ${
                                        page === roles.current_page
                                            ? 'bg-primary text-primary-foreground shadow-sm'
                                            : 'text-muted-foreground hover:bg-lightprimary hover:text-primary'
                                    }`}
                                >
                                    {page}
                                </Link>
                            ))}
                        </div>
                    </div>
                )}

                <ConfirmDialog
                    open={confirmRole !== null}
                    onClose={() => setConfirmRole(null)}
                    onConfirm={() => {
                        if (confirmRole) {
                            router.delete(`/admin/roles/${confirmRole.id}`);
                        }
                        setConfirmRole(null);
                    }}
                    title="Hapus Role"
                    message={`Hapus role "${confirmRole?.name}"? Tindakan ini tidak dapat dibatalkan.`}
                    confirmLabel="Ya, hapus"
                    variant="danger"
                />
            </div>
        </AppLayout>
    );
}

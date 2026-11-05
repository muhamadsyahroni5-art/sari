import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Trash2, KeyRound, Pencil, Plus, ShieldCheck, ShieldX, Users } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Administrasi', href: '/admin/users' },
    { title: 'User', href: '/admin/users' },
];

interface UserRow {
    id: number;
    name: string;
    nip: string | null;
    email: string;
    is_active: boolean;
    unit: { nama_unit: string } | null;
    position: { nama_jabatan: string } | null;
    roles: { id: number; name: string }[];
}

interface PaginatedUsers {
    data: UserRow[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface UserStats {
    total: number;
    active: number;
    inactive: number;
    roles: number;
}

const statCards = [
    { key: 'total' as const, label: 'Total User', icon: 'solar:users-group-rounded-linear', bg: 'from-primary/20 to-primary/5', text: 'text-primary', border: 'border-primary/20' },
    { key: 'active' as const, label: 'Aktif', icon: 'solar:check-circle-linear', bg: 'from-success/20 to-success/5', text: 'text-success', border: 'border-success/20' },
    { key: 'inactive' as const, label: 'Nonaktif', icon: 'solar:pause-circle-linear', bg: 'from-error/20 to-error/5', text: 'text-error', border: 'border-error/20' },
    { key: 'roles' as const, label: 'Jumlah Role', icon: 'solar:shield-keyhole-linear', bg: 'from-info/20 to-info/5', text: 'text-info', border: 'border-info/20' },
];

export default function UsersIndex({ users, stats, filters }: { users: PaginatedUsers; stats: UserStats; filters?: { search?: string } }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const [confirmReset, setConfirmReset] = useState<UserRow | null>(null);
    const [confirmDelete, setConfirmDelete] = useState<UserRow | null>(null);

    function applySearch(value: string) {
        router.get('/admin/users', { search: value || undefined, page: 1 }, { preserveState: true, replace: true });
    }

    function toggleActive(user: UserRow) {
        const method = user.is_active ? 'deactivate' : 'activate';
        router.patch(`/admin/users/${user.id}/${method}`);
    }

    function resetPassword(user: UserRow) {
        setConfirmReset(user);
    }

    function confirmDeleteUser(user: UserRow) {
        setConfirmDelete(user);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="User" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="card-title">User</h1>
                        <p className="text-muted-foreground mt-1 text-xs">Kelola pengguna sistem</p>
                    </div>
                    <Link
                        href="/admin/users/create"
                        className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all"
                    >
                        <Plus className="size-4" />
                        Tambah User
                    </Link>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="grid gap-[30px] sm:grid-cols-2 lg:grid-cols-4">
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
                    <div className="p-6 pb-0">
                        <div className="relative max-w-md">
                            <Icon icon="solar:search-linear" className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Cari nama / NIP / email..."
                                defaultValue={filters?.search ?? ''}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') applySearch((e.target as HTMLInputElement).value);
                                }}
                                className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border py-2 pr-3 pl-9 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                            />
                        </div>
                    </div>
                    {users.data.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-ld border-b">
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Nama</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">NIP</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Email</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Unit</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Jabatan</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Role</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Status</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-ld divide-y">
                                    {users.data.map((user) => (
                                        <tr key={user.id} className="hover:bg-muted/20 transition-colors">
                                            <td className="px-6 py-3.5 font-medium">{user.name}</td>
                                            <td className="text-muted-foreground px-6 py-3.5">{user.nip ?? '-'}</td>
                                            <td className="text-muted-foreground px-6 py-3.5">{user.email}</td>
                                            <td className="px-6 py-3.5">{user.unit?.nama_unit ?? '-'}</td>
                                            <td className="px-6 py-3.5">{user.position?.nama_jabatan ?? '-'}</td>
                                            <td className="px-6 py-3.5">
                                                <span className="inline-flex rounded-full bg-lightsuccess px-2.5 py-0.5 text-xs font-medium text-success-emphasis">
                                                    {user.roles.map((r) => r.name).join(', ')}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3.5">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                        user.is_active ? 'bg-lightsuccess text-success-emphasis' : 'bg-lighterror text-error-emphasis'
                                                    }`}
                                                >
                                                    {user.is_active ? 'Aktif' : 'Nonaktif'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3.5 text-right">
                                                <TooltipProvider>
                                                    <div className="inline-flex items-center gap-1">
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <Link
                                                                    href={`/admin/users/${user.id}/edit`}
                                                                    className="hover:bg-lightprimary text-primary inline-flex size-8 items-center justify-center rounded-md text-xs font-medium"
                                                                >
                                                                    <Pencil className="size-4" />
                                                                </Link>
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                <p>Edit</p>
                                                            </TooltipContent>
                                                        </Tooltip>
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <button
                                                                    onClick={() => toggleActive(user)}
                                                                    className="hover:bg-lightprimary text-primary inline-flex size-8 items-center justify-center rounded-md text-xs font-medium"
                                                                >
                                                                    {user.is_active ? <ShieldX className="size-4" /> : <ShieldCheck className="size-4" />}
                                                                </button>
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                <p>{user.is_active ? 'Nonaktifkan' : 'Aktifkan'}</p>
                                                            </TooltipContent>
                                                        </Tooltip>
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <button
                                                                    onClick={() => resetPassword(user)}
                                                                    className="hover:bg-lightprimary text-primary inline-flex size-8 items-center justify-center rounded-md text-xs font-medium"
                                                                >
                                                                    <KeyRound className="size-4" />
                                                                </button>
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                <p>Reset Password</p>
                                                            </TooltipContent>
                                                        </Tooltip>
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <button
                                                                    onClick={() => confirmDeleteUser(user)}
                                                                    className="hover:bg-error/10 text-error inline-flex size-8 items-center justify-center rounded-md text-xs font-medium"
                                                                >
                                                                    <Trash2 className="size-4" />
                                                                </button>
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                <p>Hapus</p>
                                                            </TooltipContent>
                                                        </Tooltip>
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
                                icon={Users}
                                title={filters?.search ? 'User tidak ditemukan' : 'Belum ada data user'}
                                description={
                                    filters?.search
                                        ? `Tidak ada user yang cocok dengan pencarian "${filters.search}".`
                                        : 'Belum ada data user yang tersedia. Tambahkan user baru untuk memulai.'
                                }
                                actionLabel={filters?.search ? undefined : 'Tambah User'}
                                actionHref={filters?.search ? undefined : '/admin/users/create'}
                            />
                        </div>
                    )}
                </CardBox>

                {users.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                            Menampilkan <span className="text-foreground font-medium">{users.from}</span> —{' '}
                            <span className="text-foreground font-medium">{users.to}</span> dari{' '}
                            <span className="text-foreground font-medium">{users.total}</span>
                        </span>
                        <div className="flex gap-1">
                            {Array.from({ length: users.last_page }, (_, i) => i + 1).map((page) => (
                                <Link
                                    key={page}
                                    href={`/admin/users?page=${page}${filters?.search ? '&search=' + encodeURIComponent(filters.search) : ''}`}
                                    className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium transition-all ${
                                        page === users.current_page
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
                    open={confirmReset !== null}
                    onClose={() => setConfirmReset(null)}
                    onConfirm={() => {
                        if (confirmReset) {
                            router.patch(`/admin/users/${confirmReset.id}/reset-password`);
                        }
                        setConfirmReset(null);
                    }}
                    title="Reset Password"
                    message={`Reset password untuk user ${confirmReset?.name}?`}
                    confirmLabel="Ya, reset"
                    variant="warning"
                />

                <ConfirmDialog
                    open={confirmDelete !== null}
                    onClose={() => setConfirmDelete(null)}
                    onConfirm={() => {
                        if (confirmDelete) {
                            router.delete(`/admin/users/${confirmDelete.id}`);
                        }
                        setConfirmDelete(null);
                    }}
                    title="Hapus User"
                    message={`Hapus user ${confirmDelete?.name}? Tindakan ini tidak dapat dibatalkan.`}
                    confirmLabel="Ya, hapus"
                    variant="danger"
                />
            </div>
        </AppLayout>
    );
}

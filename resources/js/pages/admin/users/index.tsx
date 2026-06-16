import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { KeyRound, Pencil, Plus, ShieldCheck, ShieldX, Users } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Administrasi', href: '/admin/users' },
    { title: 'User', href: '/admin/users' },
];

interface User {
    id: number;
    name: string;
    email: string;
    is_active: boolean;
    unit: { nama_unit: string } | null;
    position: { nama_jabatan: string } | null;
    roles: { id: number; name: string }[];
}

interface PaginatedUsers {
    data: User[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

export default function UsersIndex({ users }: { users: PaginatedUsers }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const [confirmUser, setConfirmUser] = useState<User | null>(null);

    function toggleActive(user: User) {
        router.patch(`/admin/users/${user.id}/toggle-active`);
    }

    function resetPassword(user: User) {
        setConfirmUser(user);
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

                <CardBox>
                    {users.data.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-ld border-b">
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Nama</th>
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
                                        <tr key={user.id} className="bg-hover transition-colors">
                                            <td className="px-6 py-3.5 font-medium">{user.name}</td>
                                            <td className="text-muted-foreground px-6 py-3.5">{user.email}</td>
                                            <td className="px-6 py-3.5">{user.unit?.nama_unit ?? '-'}</td>
                                            <td className="px-6 py-3.5">{user.position?.nama_jabatan ?? '-'}</td>
                                            <td className="px-6 py-3.5">{user.roles.map((r) => r.name).join(', ')}</td>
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
                                                <div className="inline-flex items-center gap-1">
                                                    <Link
                                                        href={`/admin/users/${user.id}/edit`}
                                                        className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all"
                                                    >
                                                        <Pencil className="size-3" />
                                                        Edit
                                                    </Link>
                                                    <button
                                                        onClick={() => toggleActive(user)}
                                                        className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all"
                                                        title={user.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                                    >
                                                        {user.is_active ? <ShieldX className="size-3" /> : <ShieldCheck className="size-3" />}
                                                        {user.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                                    </button>
                                                    <button
                                                        onClick={() => resetPassword(user)}
                                                        className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all"
                                                        title="Reset Password"
                                                    >
                                                        <KeyRound className="size-3" />
                                                        Reset Pass
                                                    </button>
                                                </div>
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
                                title="Belum ada data user"
                                description="Belum ada data user yang tersedia. Tambahkan user baru untuk memulai."
                                actionLabel="Tambah User"
                                actionHref="/admin/users/create"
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
                                    href={`/admin/users?page=${page}`}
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
                    open={confirmUser !== null}
                    onClose={() => setConfirmUser(null)}
                    onConfirm={() => {
                        if (confirmUser) {
                            router.patch(`/admin/users/${confirmUser.id}/reset-password`);
                        }
                        setConfirmUser(null);
                    }}
                    title="Reset Password"
                    message={`Reset password untuk user ${confirmUser?.name}?`}
                    confirmLabel="Ya, reset"
                    variant="warning"
                />
            </div>
        </AppLayout>
    );
}

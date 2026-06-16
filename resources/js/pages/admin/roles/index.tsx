import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Pencil, Plus, Shield, Trash2 } from 'lucide-react';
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

export default function RolesIndex({ roles }: { roles: PaginatedRoles }) {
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
                <div className="flex flex-col gap-1">
                    <h1 className="card-title">Role</h1>
                    <p className="text-muted-foreground mt-1 text-xs">Kelola peran dan hak akses pengguna</p>
                </div>

                <div className="flex items-center justify-between">
                    <div />
                    <Link
                        href="/admin/roles/create"
                        className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium"
                    >
                        <Plus className="size-4" />
                        Tambah Role
                    </Link>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                {roles.data.length > 0 ? (
                    <CardBox>
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-ld border-b">
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Nama Role</th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">
                                        Jumlah Permission
                                    </th>
                                    <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-ld divide-y">
                                {roles.data.map((role) => (
                                    <tr key={role.id} className="hover:bg-muted/20 transition-colors">
                                        <td className="flex items-center gap-2 px-6 py-3.5 font-medium capitalize">
                                            <Shield className="text-muted-foreground size-4" />
                                            {role.name}
                                        </td>
                                        <td className="px-6 py-3.5">{role.permissions_count}</td>
                                        <td className="px-6 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-1">
                                                <Link
                                                    href={`/admin/roles/${role.id}/edit`}
                                                    className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all"
                                                >
                                                    <Pencil className="size-3" />
                                                    Edit
                                                </Link>
                                                {(role.users_count ?? 0) === 0 && (
                                                    <button
                                                        onClick={() => destroy(role)}
                                                        className="hover:bg-lightprimary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-red-600 transition-all"
                                                    >
                                                        <Trash2 className="size-3" />
                                                        Hapus
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </CardBox>
                ) : (
                    <CardBox>
                        <EmptyState
                            icon={Shield}
                            title="Belum ada data role"
                            description="Belum ada data role yang tersedia. Tambahkan role baru untuk memulai."
                            actionLabel="Tambah Role"
                            actionHref="/admin/roles/create"
                        />
                    </CardBox>
                )}

                {roles.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                            Menampilkan {roles.from}-{roles.to} dari {roles.total}
                        </span>
                        <div className="flex gap-2">
                            {Array.from({ length: roles.last_page }, (_, i) => i + 1).map((page) => (
                                <Link
                                    key={page}
                                    href={`/admin/roles?page=${page}`}
                                    className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm ${
                                        page === roles.current_page ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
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

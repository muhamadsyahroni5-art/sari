import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type User } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Save, UserCog } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Administrasi', href: '/admin/users' },
    { title: 'User', href: '/admin/users' },
    { title: 'Edit', href: '' },
];

interface Option {
    id: number | string;
    name?: string;
    nama_unit?: string;
    nama_jabatan?: string;
    kode_unit?: string;
    kode_jabatan?: string;
}

export default function UsersEdit({ user, roles, units, positions }: { user: User; roles: Option[]; units: Option[]; positions: Option[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const { data, setData, put, processing, errors } = useForm({
        name: user.name,
        email: user.email,
        kode_unit: user.kode_unit ?? '',
        position_id: user.position_id ? String(user.position_id) : '',
        role: user.roles?.[0]?.name ?? '',
        is_active: user.is_active ?? true,
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        put(`/admin/users/${user.id}`);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit User" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Link href="/admin/users" className="hover:bg-muted inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm">
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div className="flex flex-col">
                        <h1 className="text-2xl font-bold tracking-tight">Edit User: {user.name}</h1>
                        <p className="text-muted-foreground text-sm">Perbarui data pengguna</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="max-w-2xl">
                    <form onSubmit={submit} className="space-y-6">
                        <div className="glass-strong space-y-6 rounded-xl p-6">
                            <div className="flex items-center gap-2 text-lg font-semibold">
                                <UserCog className="size-5" />
                                Informasi Akun
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="name" className="text-sm font-medium">
                                    Nama
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    placeholder="Masukkan nama lengkap"
                                />
                                {errors.name && (
                                    <p className="flex items-center gap-1 text-xs text-red-500">
                                        <span className="size-1.5 rounded-full bg-red-500" />
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="email" className="text-sm font-medium">
                                    Email
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    placeholder="Masukkan alamat email"
                                />
                                {errors.email && (
                                    <p className="flex items-center gap-1 text-xs text-red-500">
                                        <span className="size-1.5 rounded-full bg-red-500" />
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="kode_unit" className="text-sm font-medium">
                                    Unit
                                </label>
                                <select
                                    id="kode_unit"
                                    value={data.kode_unit}
                                    onChange={(e) => setData('kode_unit', e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    <option value="">Pilih Unit</option>
                                    {units.map((u) => (
                                        <option key={u.kode_unit ?? u.id} value={String(u.kode_unit ?? u.id)}>
                                            {u.nama_unit ?? u.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.kode_unit && (
                                    <p className="flex items-center gap-1 text-xs text-red-500">
                                        <span className="size-1.5 rounded-full bg-red-500" />
                                        {errors.kode_unit}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="position_id" className="text-sm font-medium">
                                    Jabatan
                                </label>
                                <select
                                    id="position_id"
                                    value={data.position_id}
                                    onChange={(e) => setData('position_id', e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    <option value="">Pilih Jabatan</option>
                                    {positions.map((p) => (
                                        <option key={p.id} value={String(p.id)}>
                                            {p.nama_jabatan ?? p.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.position_id && (
                                    <p className="flex items-center gap-1 text-xs text-red-500">
                                        <span className="size-1.5 rounded-full bg-red-500" />
                                        {errors.position_id}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="role" className="text-sm font-medium">
                                    Role
                                </label>
                                <select
                                    id="role"
                                    value={data.role}
                                    onChange={(e) => setData('role', e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                >
                                    <option value="">Pilih Role</option>
                                    {roles.map((r) => (
                                        <option key={r.id} value={r.name}>
                                            {r.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.role && (
                                    <p className="flex items-center gap-1 text-xs text-red-500">
                                        <span className="size-1.5 rounded-full bg-red-500" />
                                        {errors.role}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    id="is_active"
                                    type="checkbox"
                                    checked={data.is_active}
                                    onChange={(e) => setData('is_active', e.target.checked as true)}
                                    className="border-input bg-background focus-visible:ring-ring h-4 w-4 rounded focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                />
                                <label htmlFor="is_active" className="text-sm font-medium">
                                    Aktif
                                </label>
                            </div>
                            {errors.is_active && (
                                <p className="flex items-center gap-1 text-xs text-red-500">
                                    <span className="size-1.5 rounded-full bg-red-500" />
                                    {errors.is_active}
                                </p>
                            )}
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
                            >
                                <Save className="size-4" />
                                {processing ? 'Menyimpan...' : 'Perbarui'}
                            </button>
                            <Link
                                href="/admin/users"
                                className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                            >
                                Batal
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}

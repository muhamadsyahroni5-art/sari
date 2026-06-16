import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Save, UserPlus } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Administrasi', href: '/admin/users' },
    { title: 'User', href: '/admin/users' },
    { title: 'Tambah', href: '/admin/users/create' },
];

interface Option {
    id: number | string;
    name?: string;
    kode_unit?: string;
    nama_unit?: string;
    nama_jabatan?: string;
}

export default function UsersCreate({ roles, units, positions }: { roles: Option[]; units: Option[]; positions: Option[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        password: '',
        kode_unit: '',
        position_id: '',
        role: '',
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        post('/admin/users');
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah User" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex items-center gap-4">
                    <Link href="/admin/users" className="hover:bg-muted inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm">
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div className="flex flex-col">
                        <h1 className="text-2xl font-bold tracking-tight">Tambah User</h1>
                        <p className="text-muted-foreground text-sm">Buat akun pengguna baru</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="max-w-2xl">
                    <form onSubmit={submit} className="space-y-6">
                        <div className="glass-strong space-y-6 rounded-xl p-6">
                            <div className="flex items-center gap-2 text-lg font-semibold">
                                <UserPlus className="size-5" />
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
                                <label htmlFor="password" className="text-sm font-medium">
                                    Password
                                </label>
                                <input
                                    id="password"
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                    placeholder="Minimal 8 karakter"
                                />
                                {errors.password && (
                                    <p className="flex items-center gap-1 text-xs text-red-500">
                                        <span className="size-1.5 rounded-full bg-red-500" />
                                        {errors.password}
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
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
                            >
                                <Save className="size-4" />
                                {processing ? 'Menyimpan...' : 'Simpan'}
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

import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type User } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, BadgeCheck, Briefcase, Building2, Mail, Phone, Save, Shield, User as UserIcon } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Administrasi', href: '/admin/users' },
    { title: 'User', href: '/admin/users' },
    { title: 'Edit', href: '' },
];

interface Option {
    id: number | string;
    name?: string;
    kode_unit?: string;
    nama_unit?: string;
    nama_jabatan?: string;
}

function label(text: string, required?: boolean) {
    return (
        <label className="text-foreground text-sm font-medium">
            {text}
            {required && <span className="text-error"> *</span>}
        </label>
    );
}

function errorMsg(msg?: string) {
    return msg ? <p className="text-error mt-1 text-xs">{msg}</p> : null;
}

function inputClass(error?: string) {
    return `rounded-md border border-input bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent pl-10 ${error ? 'border-error' : ''}`;
}

function selectClass(error?: string) {
    return `rounded-md border border-input bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent pl-10 ${error ? 'border-error' : ''}`;
}

export default function UsersEdit({ user, roles, units, positions }: { user: User; roles: Option[]; units: Option[]; positions: Option[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const { data, setData, put, processing, errors } = useForm({
        name: user.name,
        nip: user.nip ?? '',
        pangkat: user.pangkat ?? '',
        telepon: user.telepon ?? '',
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
            <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/users"
                        className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="card-title">Edit User: {user.name}</h1>
                        <p className="text-muted-foreground mt-0.5 text-xs">Perbarui data pengguna</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <form onSubmit={submit} className="space-y-6">
                    <CardBox title="Informasi Akun" subtitle="Data identitas pengguna">
                        <div className="p-6">
                            <div className="space-y-5">
                                <div className="space-y-2">
                                    {label('Nama Lengkap', true)}
                                    <div className="relative">
                                        <UserIcon className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
                                        <input
                                            id="name"
                                            type="text"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            className={inputClass(errors.name)}
                                            placeholder="Masukkan nama lengkap"
                                        />
                                    </div>
                                    {errorMsg(errors.name)}
                                </div>

                                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                    <div className="space-y-2">
                                        {label('NIP')}
                                        <div className="relative">
                                            <BadgeCheck className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
                                            <input
                                                id="nip"
                                                type="text"
                                                value={data.nip}
                                                onChange={(e) => setData('nip', e.target.value)}
                                                className={inputClass(errors.nip)}
                                                placeholder="Nomor Induk Pegawai"
                                            />
                                        </div>
                                        {errorMsg(errors.nip)}
                                    </div>
                                    <div className="space-y-2">
                                        {label('Pangkat / Golongan')}
                                        <div className="relative">
                                            <BadgeCheck className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
                                            <input
                                                id="pangkat"
                                                type="text"
                                                value={data.pangkat}
                                                onChange={(e) => setData('pangkat', e.target.value)}
                                                className={inputClass(errors.pangkat)}
                                                placeholder="III/a - Penata Muda"
                                            />
                                        </div>
                                        {errorMsg(errors.pangkat)}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                    <div className="space-y-2">
                                        {label('Telepon')}
                                        <div className="relative">
                                            <Phone className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
                                            <input
                                                id="telepon"
                                                type="text"
                                                value={data.telepon}
                                                onChange={(e) => setData('telepon', e.target.value)}
                                                className={inputClass(errors.telepon)}
                                                placeholder="Nomor telepon / HP"
                                            />
                                        </div>
                                        {errorMsg(errors.telepon)}
                                    </div>
                                    <div className="space-y-2">
                                        {label('Email', true)}
                                        <div className="relative">
                                            <Mail className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
                                            <input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                className={inputClass(errors.email)}
                                                placeholder="contoh@email.com"
                                            />
                                        </div>
                                        {errorMsg(errors.email)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardBox>

                    <CardBox title="Organisasi & Role" subtitle="Unit, jabatan, dan hak akses">
                        <div className="p-6">
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                <div className="space-y-2">
                                    {label('Unit')}
                                    <div className="relative">
                                        <Building2 className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
                                        <select
                                            id="kode_unit"
                                            value={data.kode_unit}
                                            onChange={(e) => setData('kode_unit', e.target.value)}
                                            className={selectClass(errors.kode_unit)}
                                        >
                                            <option value="">Pilih Unit</option>
                                            {units.map((u) => (
                                                <option key={u.kode_unit ?? u.id} value={String(u.kode_unit ?? u.id)}>
                                                    {u.nama_unit ?? u.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    {errorMsg(errors.kode_unit)}
                                </div>
                                <div className="space-y-2">
                                    {label('Jabatan')}
                                    <div className="relative">
                                        <Briefcase className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
                                        <select
                                            id="position_id"
                                            value={data.position_id}
                                            onChange={(e) => setData('position_id', e.target.value)}
                                            className={selectClass(errors.position_id)}
                                        >
                                            <option value="">Pilih Jabatan</option>
                                            {positions.map((p) => (
                                                <option key={p.id} value={String(p.id)}>
                                                    {p.nama_jabatan ?? p.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    {errorMsg(errors.position_id)}
                                </div>
                            </div>

                            <div className="mt-5 space-y-2">
                                {label('Role', true)}
                                <div className="relative">
                                    <Shield className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
                                    <select
                                        id="role"
                                        value={data.role}
                                        onChange={(e) => setData('role', e.target.value)}
                                        className={selectClass(errors.role)}
                                    >
                                        <option value="">Pilih Role</option>
                                        {roles.map((r) => (
                                            <option key={r.id} value={r.name}>
                                                {r.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                {errorMsg(errors.role)}
                            </div>

                            <div className="mt-5 flex items-center gap-2">
                                <input
                                    id="is_active"
                                    type="checkbox"
                                    checked={data.is_active}
                                    onChange={(e) => setData('is_active', e.target.checked)}
                                    className="border-input bg-background focus-visible:ring-ring h-4 w-4 rounded focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                />
                                <label htmlFor="is_active" className="text-sm font-medium">
                                    Aktif
                                </label>
                            </div>
                            {errorMsg(errors.is_active)}
                        </div>
                    </CardBox>

                    <div className="flex items-center gap-3">
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
                        >
                            <Save className="size-4" />
                            {processing ? 'Menyimpan...' : 'Perbarui'}
                        </button>
                        <Link
                            href="/admin/users"
                            className="hover:bg-lightprimary text-primary inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-all"
                        >
                            Batal
                        </Link>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}

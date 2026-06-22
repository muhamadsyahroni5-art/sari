import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    Archive,
    ArrowLeft,
    ArrowRightLeft,
    BarChart3,
    Bell,
    BookOpen,
    Building2,
    Clock,
    FileText,
    FolderTree,
    LockKeyhole,
    LogIn,
    Mail,
    Save,
    Scan,
    ScanLine,
    Send,
    Settings2,
    Shield,
    Tag,
    Trash2,
    Users,
    type LucideIcon,
} from 'lucide-react';
import { useMemo } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Administrasi', href: '/admin/roles' },
    { title: 'Role', href: '/admin/roles' },
    { title: 'Edit', href: '' },
];

interface Permission {
    id: number;
    name: string;
    group: string;
}

interface RoleData {
    id: number;
    name: string;
    permissions: { id: number }[];
}

interface GroupMeta {
    icon: LucideIcon;
    label: string;
    desc: string;
    color: string;
}

const groupMeta: Record<string, GroupMeta> = {
    archives: { icon: Archive, label: 'Arsip', desc: 'Kelola arsip dinamis — buat, ubah, verifikasi, dan akses arsip rahasia', color: 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/30' },
    archive_files: { icon: FileText, label: 'File Arsip', desc: 'Upload, download, dan versioning file digital arsip', color: 'text-cyan-600 bg-cyan-100 dark:text-cyan-400 dark:bg-cyan-900/30' },
    classifications: { icon: FolderTree, label: 'Klasifikasi', desc: 'Kode klasifikasi untuk mengelompokkan arsip', color: 'text-emerald-600 bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-900/30' },
    units: { icon: Building2, label: 'Unit Kerja', desc: 'Data instansi/bagian pengelola arsip', color: 'text-violet-600 bg-violet-100 dark:text-violet-400 dark:bg-violet-900/30' },
    positions: { icon: Users, label: 'Jabatan', desc: 'Data posisi struktural dan fungsional organisasi', color: 'text-orange-600 bg-orange-100 dark:text-orange-400 dark:bg-orange-900/30' },
    security_levels: { icon: LockKeyhole, label: 'Tingkat Keamanan', desc: 'Level akses arsip — biasa, terbatas, rahasia, sangat rahasia', color: 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30' },
    retentions: { icon: Clock, label: 'JRA', desc: 'Jadwal Retensi — lama simpan dan nasib akhir arsip', color: 'text-amber-600 bg-amber-100 dark:text-amber-400 dark:bg-amber-900/30' },
    tags: { icon: Tag, label: 'Tag Arsip', desc: 'Label untuk mempermudah pencarian arsip', color: 'text-pink-600 bg-pink-100 dark:text-pink-400 dark:bg-pink-900/30' },
    digitizations: { icon: Scan, label: 'Alih Media', desc: 'Registrasi, verifikasi, dan persetujuan digitasi arsip', color: 'text-indigo-600 bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-900/30' },
    qc: { icon: ScanLine, label: 'QC', desc: 'Quality control hasil scan digitasi', color: 'text-teal-600 bg-teal-100 dark:text-teal-400 dark:bg-teal-900/30' },
    ocr: { icon: FileText, label: 'OCR', desc: 'Ubah gambar scan menjadi teks yang bisa dicari', color: 'text-sky-600 bg-sky-100 dark:text-sky-400 dark:bg-sky-900/30' },
    incoming_letters: { icon: Mail, label: 'Surat Masuk', desc: 'Catat, verifikasi, disposisi, dan unduh lampiran surat masuk', color: 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30' },
    outgoing_letters: { icon: Send, label: 'Surat Keluar', desc: 'Buat, review, tanda tangan, dan kirim surat keluar', color: 'text-lime-600 bg-lime-100 dark:text-lime-400 dark:bg-lime-900/30' },
    dispositions: { icon: ArrowRightLeft, label: 'Disposisi', desc: 'Teruskan surat ke unit terkait, selesaikan atau batalkan', color: 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/30' },
    borrows: { icon: BookOpen, label: 'Peminjaman', desc: 'Ajukan, setujui, tolak, dan kembalikan arsip pinjaman', color: 'text-purple-600 bg-purple-100 dark:text-purple-400 dark:bg-purple-900/30' },
    disposals: { icon: Trash2, label: 'Pemusnahan', desc: 'Usul, setujui, dan eksekusi pemusnahan arsip', color: 'text-rose-600 bg-rose-100 dark:text-rose-400 dark:bg-rose-900/30' },
    dashboard: { icon: BarChart3, label: 'Dashboard', desc: 'Akses statistik, analitik, dan laporan eksekutif', color: 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/30' },
    reports: { icon: FileText, label: 'Laporan', desc: 'Cetak PDF, ekspor Excel, dan lihat laporan', color: 'text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-800/50' },
    settings: { icon: Settings2, label: 'Pengaturan', desc: 'Konfigurasi aplikasi, backup, restore, dan penyimpanan', color: 'text-slate-600 bg-slate-100 dark:text-slate-400 dark:bg-slate-900/30' },
    users: { icon: Users, label: 'Pengguna', desc: 'Buat, ubah, aktifkan/nonaktifkan, dan reset password akun', color: 'text-indigo-600 bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-900/30' },
    roles: { icon: Shield, label: 'Role', desc: 'Kelola peran dan hak akses pengguna', color: 'text-amber-600 bg-amber-100 dark:text-amber-400 dark:bg-amber-900/30' },
    permissions: { icon: Shield, label: 'Permission', desc: 'Kelola izin akses yang tersedia dalam sistem', color: 'text-orange-600 bg-orange-100 dark:text-orange-400 dark:bg-orange-900/30' },
    notifications: { icon: Bell, label: 'Notifikasi', desc: 'Kirim, lihat, dan hapus notifikasi sistem', color: 'text-pink-600 bg-pink-100 dark:text-pink-400 dark:bg-pink-900/30' },
    audit_logs: { icon: LogIn, label: 'Audit Log', desc: 'Lacak riwayat aktivitas dan catatan audit pengguna', color: 'text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-800/50' },
    vital_archives: { icon: Archive, label: 'Arsip Vital', desc: 'Registrasi dan pengelolaan arsip vital sesuai KMA 609', color: 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30' },
    guarded_archives: { icon: LockKeyhole, label: 'Arsip Terjaga', desc: 'Pemberkasan dan pelaporan arsip terjaga sesuai KMA 609', color: 'text-purple-600 bg-purple-100 dark:text-purple-400 dark:bg-purple-900/30' },
    storage_locations: { icon: Building2, label: 'Lokasi Simpan', desc: 'Data ruang/boks/rak penyimpanan arsip', color: 'text-slate-600 bg-slate-100 dark:text-slate-400 dark:bg-slate-900/30' },
};

const permLabels: Record<string, string> = {
    view: 'Lihat', create: 'Tambah', update: 'Ubah', delete: 'Hapus',
    approve: 'Setujui', reject: 'Tolak', verify: 'Verifikasi', submit: 'Kirim',
    export: 'Ekspor', print: 'Cetak', download: 'Unduh', upload: 'Unggah',
    restore: 'Pulihkan', destroy: 'Musnahkan', transfer: 'Transfer',
    request: 'Ajukan', return: 'Kembalikan', send: 'Kirim', sign: 'Tanda tangan',
    review: 'Review', complete: 'Selesaikan', cancel: 'Batalkan', assign: 'Tetapkan',
    process: 'Proses', reprocess: 'Proses Ulang', generate_report: 'Generate Laporan',
    change_security: 'Ubah Keamanan', change_status: 'Ubah Status', qr_verify: 'Verifikasi QR',
    view_secret: 'Lihat Rahasia', view_top_secret: 'Lihat Sangat Rahasia',
    versioning: 'Versioning', restore_version: 'Pulihkan Versi', disposition: 'Disposisi',
    activate: 'Aktifkan', deactivate: 'Nonaktifkan', reset_password: 'Reset Password',
    backup: 'Backup', storage: 'Penyimpanan', search: 'Pencarian',
    analytics: 'Analitik', executive: 'Eksekutif',
    protection: 'Perlindungan', recovery: 'Penyelamatan', evaluate: 'Evaluasi',
    filed: 'Pemberkasan', report: 'Laporan',
};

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

function readablePerm(name: string): string {
    const parts = name.split('.');
    const action = parts.slice(1).join('.');
    return permLabels[action] ?? action.replace(/_/g, ' ');
}

export default function RolesEdit({ role, permissions }: { role: RoleData; permissions: Permission[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const { data, setData, put, processing, errors } = useForm({
        name: role.name,
        permissions: role.permissions.map((p) => p.id),
    });

    function togglePermission(id: number) {
        setData('permissions', data.permissions.includes(id) ? data.permissions.filter((p) => p !== id) : [...data.permissions, id]);
    }

    function submit(e: React.FormEvent) {
        e.preventDefault();
        put(`/admin/roles/${role.id}`);
    }

    const grouped = useMemo(
        () =>
            permissions.reduce<Record<string, Permission[]>>((acc, p) => {
                if (!acc[p.group]) acc[p.group] = [];
                acc[p.group].push(p);
                return acc;
            }, {}),
        [permissions],
    );

    const groupKeys = useMemo(
        () =>
            Object.keys(grouped).sort((a, b) => {
                const order = [
                    'archives', 'archive_files', 'classifications', 'units', 'positions',
                    'security_levels', 'retentions', 'tags', 'digitizations', 'qc', 'ocr',
                    'incoming_letters', 'outgoing_letters', 'dispositions', 'borrows', 'disposals',
                    'dashboard', 'reports', 'users', 'roles', 'permissions',
                    'notifications', 'audit_logs', 'settings',
                    'vital_archives', 'guarded_archives', 'storage_locations',
                ];
                return order.indexOf(a) - order.indexOf(b);
            }),
        [grouped],
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Role" />
            <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                    <Link
                        href="/admin/roles"
                        className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all"
                    >
                        <ArrowLeft className="size-4" />
                        Kembali
                    </Link>
                    <div>
                        <h1 className="card-title">Edit Role: {role.name}</h1>
                        <p className="text-muted-foreground mt-0.5 text-xs">Atur hak akses untuk peran ini</p>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <form onSubmit={submit} className="space-y-6">
                    <CardBox title="Informasi Role" subtitle="Nama peran yang akan ditampilkan">
                        <div className="p-6">
                            <div className="max-w-md space-y-2">
                                {label('Nama Role', true)}
                                <div className="relative">
                                    <Shield className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
                                    <input
                                        id="name"
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className="rounded-md border border-input bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent pl-10"
                                        placeholder="Masukkan nama role"
                                    />
                                </div>
                                {errorMsg(errors.name)}
                            </div>
                        </div>
                    </CardBox>

                    <CardBox
                        title="Hak Akses"
                        subtitle="Aktifkan permission yang sesuai untuk role ini"
                        headerAction={
                            <span className="text-muted-foreground hidden items-center gap-2 text-xs sm:flex">
                                <span className="bg-primary inline-flex size-2 rounded-full" />
                                <span>
                                    <span className="text-foreground font-semibold">{data.permissions.length}</span> dari{' '}
                                    <span className="text-foreground font-semibold">{permissions.length}</span> dipilih
                                </span>
                            </span>
                        }
                    >
                        {errorMsg(errors.permissions)}
                        <div className="grid gap-3 p-6 md:grid-cols-2 lg:grid-cols-3">
                            {groupKeys.map((group) => {
                                const perms = grouped[group];
                                const meta = groupMeta[group];
                                const Icon = meta?.icon ?? Shield;
                                const allSelected = perms.every((p) => data.permissions.includes(p.id));
                                const someSelected = perms.some((p) => data.permissions.includes(p.id));
                                const count = perms.filter((p) => data.permissions.includes(p.id)).length;
                                function toggleAll() {
                                    if (allSelected) {
                                        setData(
                                            'permissions',
                                            data.permissions.filter((id) => !perms.some((p) => p.id === id)),
                                        );
                                    } else {
                                        const newPerms = [...data.permissions];
                                        for (const p of perms) {
                                            if (!newPerms.includes(p.id)) newPerms.push(p.id);
                                        }
                                        setData('permissions', newPerms);
                                    }
                                }

                                return (
                                    <div
                                        key={group}
                                        className={`rounded-xl border p-3 shadow-xs transition-all ${
                                            someSelected ? 'bg-primary/[0.02]' : 'bg-card'
                                        } ${allSelected ? 'border-primary/30' : ''}`}
                                    >
                                        <div className="mb-3 flex items-start justify-between gap-2">
                                            <div className="flex min-w-0 items-center gap-2.5">
                                                <div className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${meta?.color ?? 'bg-muted'}`}>
                                                    <Icon className="size-4" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-semibold">{meta?.label ?? group}</p>
                                                    <p className="text-muted-foreground text-[11px] leading-snug">{meta?.desc ?? ''}</p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={toggleAll}
                                                className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium transition-all hover:scale-105 active:scale-95 ${
                                                    allSelected
                                                        ? 'bg-primary/10 text-primary'
                                                        : 'bg-muted/50 text-muted-foreground hover:text-foreground'
                                                }`}
                                                title={allSelected ? 'Hapus semua' : 'Pilih semua'}
                                            >
                                                {allSelected ? 'Semua' : `${count}/${perms.length}`}
                                            </button>
                                        </div>
                                        <div className="space-y-px">
                                            {perms.map((perm) => {
                                                const checked = data.permissions.includes(perm.id);
                                                const actionLabel = readablePerm(perm.name);
                                                return (
                                                    <label
                                                        key={perm.id}
                                                        className={`hover:bg-muted/40 flex cursor-pointer items-center gap-2 rounded-md px-2.5 py-1 text-xs transition-all ${checked ? 'bg-primary/5' : ''}`}
                                                        title={perm.name}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={checked}
                                                            onChange={() => togglePermission(perm.id)}
                                                            className="border-input bg-background focus-visible:ring-ring h-3.5 w-3.5 rounded focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                                        />
                                                        <span className={checked ? 'text-foreground font-medium' : 'text-muted-foreground'}>
                                                            {actionLabel}
                                                        </span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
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
                            href="/admin/roles"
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

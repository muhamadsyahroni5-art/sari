import ConfirmDialog from '@/components/confirm-dialog';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { formatDate, formatDateTime } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Icon } from '@iconify/react';
import { AlertTriangle, ArrowLeft, CheckCircle2, Download, Edit, Eye, History, XCircle } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip Vital', href: '/admin/vital-archives' },
    { title: 'Detail', href: '' },
];

const protectionLabels: Record<string, string> = {
    duplication: 'Duplikasi',
    dispersal: 'Dispersal',
    digitization: 'Digitalisasi',
    insurance: 'Asuransi',
    special_storage: 'Penyimpanan Khusus',
};

export default function Show({ register }: { register: any }) {
    const { auth } = usePage().props as any;
    const authUser = auth?.user;
    const [verifyDialog, setVerifyDialog] = useState(false);
    const [verifyNote, setVerifyNote] = useState('');
    const [tab, setTab] = useState<'detail' | 'protection' | 'recovery' | 'evaluation' | 'history'>('detail');

    function handleVerify() {
        router.post(`/admin/vital-archives/${register.id}/verify`, { dasar_penetapan_vital: verifyNote }, { preserveScroll: true });
        setVerifyDialog(false);
    }

    function isDateOverdue(date: string | null): boolean {
        if (!date) return false;
        return new Date(date) <= new Date();
    }

    const tabs = [
        { key: 'detail' as const, label: 'Detail Register', icon: 'solar:document-text-linear' },
        { key: 'protection' as const, label: 'Perlindungan', icon: 'solar:shield-linear' },
        { key: 'recovery' as const, label: 'Penyelamatan', icon: 'solar:health-linear' },
        { key: 'evaluation' as const, label: 'Evaluasi', icon: 'solar:chart-2-linear' },
        { key: 'history' as const, label: 'Riwayat', icon: 'solar:clock-circle-linear' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Detail Arsip Vital" />
            <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                    <Link href="/admin/vital-archives" className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all">
                        <ArrowLeft className="size-4" /> Kembali
                    </Link>
                    <div className="flex-1">
                        <h1 className="card-title">{register.nomor_register}</h1>
                        <Link href={`/admin/archives/${register.archive_id}`} className="text-muted-foreground mt-0.5 text-xs hover:text-primary transition-colors">{register.archive?.judul_arsip}</Link>
                    </div>
                </div>

                <FlashMessages />

                <CardBox>
                    <div className="flex items-center justify-between border-b px-6 py-3">
                        <div className="flex gap-6 overflow-x-auto">
                            {tabs.map((t) => (
                                <button key={t.key} onClick={() => setTab(t.key)}
                                    className={`flex items-center gap-2 px-1 py-2 text-sm font-medium transition-all border-b-2 ${tab === t.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                                >
                                    <Icon icon={t.icon} className="size-4" />
                                    {t.label}
                                </button>
                            ))}
                        </div>
                        <div className="flex items-center gap-2">
                            {!register.verified_at && (
                                <button onClick={() => setVerifyDialog(true)}
                                    className="bg-success text-success-foreground hover:bg-success/90 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all active:scale-95"
                                >
                                    <CheckCircle2 className="size-3.5" /> Verifikasi
                                </button>
                            )}
                            <Link href={`/admin/vital-archives/${register.id}/edit`}
                                className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all"
                            >
                                <Edit className="size-3.5" /> Edit
                            </Link>
                            {register.verified_at && (
                                <span className="bg-lightsuccess text-success inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">Terverifikasi</span>
                            )}
                        </div>
                    </div>

                    {tab === 'detail' && (
                        <div className="p-6">
                            <div className="grid gap-6 lg:grid-cols-3">
                                <div className="lg:col-span-2 space-y-6">
                                    <div>
                                        <p className="text-sm font-semibold mb-3">Informasi Arsip</p>
                                        <dl className="space-y-3 text-sm">
                                            <div className="flex justify-between gap-4">
                                                <dt className="text-muted-foreground shrink-0">Nomor Arsip</dt>
                                                <dd className="text-right font-medium">{register.archive?.nomor_arsip ?? <span className="text-muted-foreground/40">&mdash;</span>}</dd>
                                            </div>
                                            <div className="flex justify-between gap-4">
                                                <dt className="text-muted-foreground shrink-0">Judul Arsip</dt>
                                                <dd className="text-right font-medium">
                                                    {register.archive ? (
                                                        <Link href={`/admin/archives/${register.archive_id}`} className="text-primary hover:underline">{register.archive.judul_arsip}</Link>
                                                    ) : <span className="text-muted-foreground/40">&mdash;</span>}
                                                </dd>
                                            </div>
                                            {[
                                                ['Klasifikasi', register.archive?.classification?.nama_klasifikasi],
                                                ['Unit Pengolah', register.archive?.unit ? `${register.archive.unit.nama_unit} (${register.archive.unit.kode_unit})` : null],
                                                ['Tingkat Keamanan', register.archive?.security_level?.nama_tingkat],
                                            ].map(([label, value]) => (
                                                <div key={label as string} className="flex justify-between gap-4">
                                                    <dt className="text-muted-foreground shrink-0">{label}</dt>
                                                    <dd className="text-right font-medium">{value ?? <span className="text-muted-foreground/40">&mdash;</span>}</dd>
                                                </div>
                                            ))}
                                            <div className="flex justify-between gap-4">
                                                <dt className="text-muted-foreground shrink-0">Status Vital</dt>
                                                <dd>{register.verified_at ? <span className="bg-lightsuccess text-success inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">Terverifikasi</span> : <span className="bg-lightwarning text-warning inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium">Pending</span>}</dd>
                                            </div>
                                            {register.verified_at && (
                                                <>
                                                    {[['Diverifikasi oleh', register.verifier?.name],
                                                    ['Tgl Verifikasi', register.verified_at ? formatDate(register.verified_at) : null]].map(([label, value]) => (
                                                        <div key={label as string} className="flex justify-between gap-4">
                                                            <dt className="text-muted-foreground shrink-0">{label}</dt>
                                                            <dd className="text-right font-medium">{value ?? <span className="text-muted-foreground/40">&mdash;</span>}</dd>
                                                        </div>
                                                    ))}
                                                </>
                                            )}
                                        </dl>
                                    </div>
                                    {register.archive?.files?.length > 0 && (
                                        <div>
                                            <p className="text-sm font-semibold mb-3">Berkas Arsip</p>
                                            <div className="space-y-2">
                                                {register.archive.files.map((file: any) => (
                                                    <div key={file.id} className="bg-muted flex items-center justify-between rounded-lg px-4 py-2.5">
                                                        <div className="min-w-0 flex-1">
                                                            <p className="truncate text-sm font-medium">{file.nama_file ?? file.file_name}</p>
                                                            {file.file_size && <p className="text-muted-foreground text-xs">{file.file_size}</p>}
                                                        </div>
                                                        <div className="flex items-center gap-1 shrink-0">
                                                            <button onClick={() => window.open(`/admin/archive-files/${file.id}/view`, '_blank')}
                                                                className="text-muted-foreground hover:text-primary inline-flex size-8 items-center justify-center rounded-md transition-colors"
                                                                title="Lihat"
                                                            >
                                                                <Eye className="size-4" />
                                                            </button>
                                                            <button onClick={() => window.open(`/admin/archive-files/${file.id}/download`, '_blank')}
                                                                className="text-muted-foreground hover:text-primary inline-flex size-8 items-center justify-center rounded-md transition-colors"
                                                                title="Download"
                                                            >
                                                                <Download className="size-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="space-y-6">
                                    <div>
                                        <p className="text-sm font-semibold mb-3">Data Register</p>
                                        <dl className="space-y-3 text-sm">
                                            {[
                                                ['Nomor Urut', register.nomor_urut],
                                                ['Unit Pengolah', register.archive?.unit ? `${register.archive.unit.nama_unit} (${register.archive.unit.kode_unit})` : register.unit_pengolah],
                                                ['Jenis / Item Series', register.jenis_item_series],
                                                ['Media Simpan', register.media_simpan],
                                                ['Volume', register.volume],
                                                ['Periode / Kurun Waktu', register.kurun_waktu_awal ? `${register.kurun_waktu_awal} - ${register.kurun_waktu_akhir ?? 'sekarang'}` : null],
                                                ['Jangka Simpan', register.jangka_simpan],
                                                ['Status Hukum', register.status_hukum],
                                                ['Lokasi Simpan', register.lokasi_fisik_register],
                                                ['Sarana Simpan', register.sarana_simpan],
                                            ].map(([label, value]) => (
                                                <div key={label as string} className="flex justify-between gap-4">
                                                    <dt className="text-muted-foreground shrink-0">{label}</dt>
                                                    <dd className="text-right font-medium">{value ?? <span className="text-muted-foreground/40">&mdash;</span>}</dd>
                                                </div>
                                            ))}
                                            <div className="flex justify-between gap-4">
                                                <dt className="text-muted-foreground shrink-0">Metode Pelindungan</dt>
                                                <dd className="text-right">{register.metode_pelindungan?.length ? register.metode_pelindungan.map((m: string) => protectionLabels[m]).join(', ') : <span className="text-muted-foreground/40">&mdash;</span>}</dd>
                                            </div>
                                        </dl>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {tab === 'protection' && (
                        <div className="p-6">
                            <p className="text-muted-foreground mb-4 text-xs">Kelola metode perlindungan dan pengamanan arsip vital</p>
                            <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.target as HTMLFormElement); router.post(`/admin/vital-archives/${register.id}/protection`, Object.fromEntries(fd), { preserveScroll: true }); }}
                                className="space-y-5">
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                    {[
                                        { id: 'is_duplikasi', label: 'Duplikasi', desc: 'Salinan cadangan tersedia' },
                                        { id: 'is_dispersal', label: 'Dispersal', desc: 'Tersebar di lokasi berbeda' },
                                        { id: 'is_digitalisasi', label: 'Digitalisasi', desc: 'Sudah dialihmediakan' },
                                    ].map((item) => (
                                        <label key={item.id} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-all ${(register as any)[item.id] ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'}`}>
                                            <input type="checkbox" id={item.id} name={item.id} defaultChecked={(register as any)[item.id]} className="mt-0.5 rounded border-gray-300 text-primary focus:ring-primary" />
                                            <div>
                                                <p className="text-sm font-medium">{item.label}</p>
                                                <p className="text-muted-foreground text-xs">{item.desc}</p>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-foreground text-sm font-medium">Tingkat Keamanan Tambahan</label>
                                    <input type="text" name="tingkat_keamanan_tambahan" defaultValue={register.tingkat_keamanan_tambahan ?? ''}
                                        className="rounded-md border border-input bg-transparent dark:bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary dark:focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent max-w-md"
                                        placeholder="contoh: Brankas, CCTV, akses terbatas" />
                                </div>
                                <button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95">
                                    Simpan Perlindungan
                                </button>
                            </form>
                        </div>
                    )}

                    {tab === 'recovery' && (
                        <div className="p-6">
                            <p className="text-muted-foreground mb-4 text-xs">Rencana penyelamatan dan pemulihan arsip vital saat terjadi bencana</p>
                            <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.target as HTMLFormElement); router.post(`/admin/vital-archives/${register.id}/recovery`, Object.fromEntries(fd), { preserveScroll: true }); }}
                                className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-foreground text-sm font-medium">Prioritas Recovery</label>
                                    <textarea name="prioritas_recovery" defaultValue={register.prioritas_recovery ?? ''} rows={3}
                                        className="rounded-md border border-input bg-transparent dark:bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary dark:focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent"
                                        placeholder="Urutan prioritas penyelamatan saat bencana..." />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-foreground text-sm font-medium">Rencana Penyelamatan</label>
                                    <textarea name="rencana_penyelamatan" defaultValue={register.rencana_penyelamatan ?? ''} rows={3}
                                        className="rounded-md border border-input bg-transparent dark:bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary dark:focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent"
                                        placeholder="Langkah-langkah penyelamatan..." />
                                </div>
                                <button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95">
                                    Simpan Rencana
                                </button>
                            </form>
                        </div>
                    )}

                    {tab === 'evaluation' && (
                        <div className="p-6">
                            <div className="grid gap-6 lg:grid-cols-2">
                                <div>
                                    <p className="text-sm font-semibold mb-3">Evaluasi Periodik</p>
                                    <p className="text-muted-foreground mb-4 text-xs">Catat hasil evaluasi arsip vital secara periodik</p>
                                    <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.target as HTMLFormElement); router.post(`/admin/vital-archives/${register.id}/evaluate`, { catatan: fd.get('catatan'), tgl_evaluasi_berikutnya: fd.get('tgl_evaluasi_berikutnya') }, { preserveScroll: true }); }}
                                        className="space-y-5">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-foreground text-sm font-medium">Evaluasi Terakhir</label>
                                                <input type="text" value={register.tgl_evaluasi_terakhir ? formatDate(register.tgl_evaluasi_terakhir) : '-'} disabled
                                                    className="rounded-md border border-input bg-muted w-full text-sm px-3 py-2.5" />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-foreground text-sm font-medium">Evaluasi Berikutnya <span className="text-error">*</span></label>
                                                <div className="relative">
                                                    <input type="date" name="tgl_evaluasi_berikutnya" defaultValue={register.tgl_evaluasi_berikutnya ?? ''} required
                                                        className="rounded-md border border-input bg-transparent dark:bg-transparent w-full text-sm py-2.5 pr-9 pl-3 focus:border-primary dark:focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent" />
                                                    <Icon icon="solar:calendar-linear" className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-foreground text-sm font-medium">Catatan Evaluasi</label>
                                            <textarea name="catatan" defaultValue={register.catatan ?? ''} rows={3}
                                                className="rounded-md border border-input bg-transparent dark:bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary dark:focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent"
                                                placeholder="Hasil evaluasi..." />
                                        </div>
                                        <button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95">
                                            Catat Evaluasi
                                        </button>
                                    </form>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold mb-3">Riwayat Evaluasi</p>
                                    {register.tgl_evaluasi_terakhir ? (
                                        <div className="space-y-4">
                                            <dl className="space-y-3 text-sm">
                                                <div className="flex justify-between gap-4">
                                                    <dt className="text-muted-foreground">Terakhir Evaluasi</dt>
                                                    <dd className="font-medium">{formatDate(register.tgl_evaluasi_terakhir)}</dd>
                                                </div>
                                                {register.tgl_evaluasi_berikutnya && (
                                                    <div className="flex justify-between gap-4">
                                                        <dt className="text-muted-foreground">Evaluasi Berikutnya</dt>
                                                        <dd className={`font-medium ${isDateOverdue(register.tgl_evaluasi_berikutnya) ? 'text-error' : 'text-success'}`}>
                                                            {formatDate(register.tgl_evaluasi_berikutnya)}
                                                        </dd>
                                                    </div>
                                                )}
                                            </dl>
                                            {isDateOverdue(register.tgl_evaluasi_berikutnya) && (
                                                <div className="bg-lighterror text-error flex items-center gap-2 rounded-lg p-3 text-xs font-medium">
                                                    <AlertTriangle className="size-4" /> Evaluasi berikutnya sudah lewat! Segera lakukan evaluasi.
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <p className="text-muted-foreground text-sm">Belum ada evaluasi yang dicatat.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                    {tab === 'history' && (
                        <div className="p-6">
                            {register.edit_requests?.length > 0 ? (
                                <div className="space-y-4">
                                    {[...register.edit_requests].reverse().map((req: any) => {
                                        const oldD = req.old_data ?? {};
                                        const newD = req.new_data ?? {};
                                        const changed = Object.keys(newD).filter((k) => JSON.stringify(oldD[k]) !== JSON.stringify(newD[k]));
                                        const fieldLabels: Record<string, string> = {
                                            nomor_urut: 'Nomor Urut',
                                            jenis_item_series: 'Jenis/Series Arsip',
                                            media_simpan: 'Media Simpan',
                                            volume: 'Volume',
                                            kurun_waktu_awal: 'Kurun Waktu Awal',
                                            kurun_waktu_akhir: 'Kurun Waktu Akhir',
                                            jangka_simpan: 'Jangka Simpan',
                                            unit_pengolah: 'Unit Pengolah',
                                            status_hukum: 'Status Hukum',
                                            sarana_simpan: 'Sarana Simpan',
                                            lokasi_fisik_register: 'Lokasi Simpan',
                                            metode_pelindungan: 'Metode Pelindungan',
                                            catatan: 'Catatan',
                                        };
                                        const formatVal = (val: unknown): string => {
                                            if (val === null || val === undefined || val === '') return '-';
                                            if (Array.isArray(val)) return val.join(', ');
                                            if (typeof val === 'object') return JSON.stringify(val);
                                            return String(val);
                                        };
                                        return (
                                            <div key={req.id} className="rounded-lg border p-4">
                                                <div className="flex items-center justify-between mb-3">
                                                    <div className="flex items-center gap-3">
                                                        <History className="text-muted-foreground size-4" />
                                                        <div>
                                                            <p className="text-sm font-medium">
                                                                Diajukan oleh {req.requester?.name ?? '-'}
                                                            </p>
                                                            <p className="text-muted-foreground text-xs">{formatDateTime(req.created_at)}</p>
                                                        </div>
                                                    </div>
                                                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${req.status === 'approved' ? 'bg-lightsuccess text-success' : req.status === 'rejected' ? 'bg-lighterror text-error' : req.status === 'cancelled' ? 'bg-lightsecondary text-secondary' : 'bg-lightwarning text-warning'}`}>
                                                        {req.status === 'approved' ? 'Disetujui' : req.status === 'rejected' ? 'Ditolak' : req.status === 'cancelled' ? 'Dibatalkan' : 'Menunggu'}
                                                    </span>
                                                    {req.status === 'pending' && authUser && req.requested_by === authUser.id && (
                                                        <button onClick={() => { if (confirm('Batalkan permintaan edit ini?')) router.post(`/admin/vital-archives/edit-requests/${req.id}/cancel`); }}
                                                            className="text-error hover:bg-error/10 inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-all ml-2">
                                                            <XCircle className="size-3.5" /> Batalkan
                                                        </button>
                                                    )}
                                                </div>
                                                {req.reviewer && (
                                                    <p className="text-muted-foreground text-xs mb-2">
                                                        Diproses oleh {req.reviewer.name}
                                                        {req.reviewed_at ? ` pada ${formatDateTime(req.reviewed_at)}` : ''}
                                                    </p>
                                                )}
                                                {req.notes && (
                                                    <div className="rounded-md bg-error/5 border border-error/20 p-2 text-xs text-muted-foreground mb-3">
                                                        <span className="font-medium text-error">Catatan: </span>{req.notes}
                                                    </div>
                                                )}
                                                {changed.length > 0 && (
                                                    <div className="overflow-x-auto">
                                                        <table className="w-full text-xs">
                                                            <thead>
                                                                <tr className="border-b text-left text-muted-foreground">
                                                                    <th className="px-2 py-1 font-medium">Field</th>
                                                                    <th className="px-2 py-1 font-medium">Nilai Lama</th>
                                                                    <th className="px-2 py-1 font-medium">Nilai Baru</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {changed.map((field) => (
                                                                    <tr key={field} className="border-b last:border-0">
                                                                        <td className="px-2 py-1 text-muted-foreground font-medium">{fieldLabels[field] ?? field}</td>
                                                                        <td className="px-2 py-1 text-muted-foreground line-through">{formatVal(oldD[field])}</td>
                                                                        <td className="px-2 py-1 font-medium text-primary">{formatVal(newD[field])}</td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-12">
                                    <History className="text-muted-foreground size-10 mb-3" />
                                    <p className="text-muted-foreground text-sm">Belum ada riwayat perubahan</p>
                                </div>
                            )}
                        </div>
                    )}
                </CardBox>
            </div>

            <ConfirmDialog
                open={verifyDialog}
                onClose={() => setVerifyDialog(false)}
                onConfirm={handleVerify}
                title="Verifikasi Arsip Vital"
                message="Konfirmasi penetapan arsip ini sebagai Arsip Vital?"
                confirmLabel="Verifikasi"
                cancelLabel="Batal"
            >
                <div className="space-y-2">
                    <input
                        value={verifyNote}
                        onChange={(e) => setVerifyNote(e.target.value)}
                        placeholder="Dasar penetapan (wajib)..."
                        className="rounded-md border border-input bg-transparent dark:bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary dark:focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent"
                    />
                </div>
            </ConfirmDialog>
        </AppLayout>
    );
}

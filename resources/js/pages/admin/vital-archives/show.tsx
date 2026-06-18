import ConfirmDialog from '@/components/confirm-dialog';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Icon } from '@iconify/react';
import { AlertTriangle, ArrowLeft, CheckCircle2, Edit } from 'lucide-react';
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
    const [verifyDialog, setVerifyDialog] = useState(false);
    const [verifyNote, setVerifyNote] = useState('');
    const [tab, setTab] = useState<'detail' | 'protection' | 'recovery' | 'evaluation'>('detail');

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
                        <p className="text-muted-foreground mt-0.5 text-xs">{register.archive?.judul_arsip}</p>
                    </div>
                </div>

                <FlashMessages />

                <CardBox>
                    <div className="flex items-center justify-between border-b px-6 py-3">
                        <div className="flex gap-6">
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
                                            {[
                                                ['Nomor Arsip', register.archive?.nomor_arsip],
                                                ['Judul Arsip', register.archive?.judul_arsip],
                                                ['Klasifikasi', register.archive?.classification?.nama_klasifikasi],
                                                ['Unit', register.archive?.unit?.nama_unit],
                                                ['Tingkat Keamanan', register.archive?.securityLevel?.nama_tingkat],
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
                                </div>
                                <div className="space-y-6">
                                    <div>
                                        <p className="text-sm font-semibold mb-3">Data Register</p>
                                        <dl className="space-y-3 text-sm">
                                            {[
                                                ['Unit Pengolah', register.unit_pengolah],
                                                ['Nomor Urut', register.nomor_urut],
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
                                                <input type="date" name="tgl_evaluasi_berikutnya" defaultValue={register.tgl_evaluasi_berikutnya ?? ''} required
                                                    className="rounded-md border border-input bg-transparent dark:bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary dark:focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent" />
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

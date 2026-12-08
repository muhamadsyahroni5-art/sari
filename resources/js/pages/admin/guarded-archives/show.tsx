import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Icon } from '@iconify/react';
import { ArrowLeft, CheckCircle, Edit, FileText, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip Terjaga', href: '/admin/guarded-archives' },
    { title: 'Detail', href: '' },
];

const kategoriLabels: Record<string, string> = {
    kependudukan: 'Kependudukan',
    kewilayahan: 'Kewilayahan',
    kepulauan: 'Kepulauan',
    perbatasan: 'Perbatasan',
    perjanjian_internasional: 'Perjanjian Internasional',
    kontrak_karya: 'Kontrak Karya',
    masalah_pemerintahan_strategis: 'Masalah Pemerintahan Strategis',
};

const statusConfig: Record<string, { label: string; icon: string; classes: string }> = {
    identified: { label: 'Teridentifikasi', icon: 'solar:document-linear', classes: 'bg-lightprimary text-primary' },
    filed: { label: 'Tersusun', icon: 'solar:file-text-linear', classes: 'bg-lightinfo text-info' },
    reported: { label: 'Terdokumentasi', icon: 'solar:document-text-linear', classes: 'bg-lightwarning text-warning' },
    submitted: { label: 'Terserahkan', icon: 'solar:shield-check-linear', classes: 'bg-lightsuccess text-success' },
};

const statusSteps = [
    { key: 'identified', label: 'Identifikasi', desc: 'Arsip diidentifikasi sebagai arsip terjaga', icon: 'solar:document-linear' },
    { key: 'filed', label: 'Pemberkasan', desc: 'Berkas arsip disusun dan diberkaskan', icon: 'solar:file-text-linear' },
    { key: 'reported', label: 'Pelaporan', desc: 'Dokumen pelaporan diupload dan dilaporkan', icon: 'solar:document-text-linear' },
    { key: 'submitted', label: 'Penyerahan ke ANRI', desc: 'Salinan autentik diserahkan ke ANRI', icon: 'solar:shield-check-linear' },
];

const statusOrder: Record<string, number> = { identified: 0, filed: 1, reported: 2, submitted: 3 };

export default function GuardedArchivesShow({ archive }: { archive: any }) {
    const currentStep = statusOrder[archive.status] ?? 0;
    const [showSubmitForm, setShowSubmitForm] = useState(false);
    const permissions = (usePage().props.auth as { permissions?: string[] } | undefined)?.permissions ?? [];
    const canDelete = permissions.includes('guarded_archives.delete');

    function handleDelete() {
        if (!confirm('Hapus registrasi arsip terjaga ini? Kategori arsip akan dikembalikan.')) {
            return;
        }

        router.delete(`/admin/guarded-archives/${archive.id}`);
    }

    function handleFiled() {
        router.post(`/admin/guarded-archives/${archive.id}/filed`, {}, { preserveScroll: true });
    }

    function handleReport(e: React.FormEvent) {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        router.post(`/admin/guarded-archives/${archive.id}/report`, formData, { preserveScroll: true, headers: { 'Content-Type': 'multipart/form-data' } });
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        router.post(`/admin/guarded-archives/${archive.id}/submit`, formData, { preserveScroll: true, headers: { 'Content-Type': 'multipart/form-data' } });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Detail Arsip Terjaga" />
            <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                    <Link href="/admin/guarded-archives" className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all">
                        <ArrowLeft className="size-4" /> Kembali
                    </Link>
                    <div className="flex-1">
                        <h1 className="card-title">{archive.nomor_register}</h1>
                        <p className="text-muted-foreground mt-0.5 text-xs">{kategoriLabels[archive.kategori] || archive.kategori}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusConfig[archive.status]?.classes || 'bg-muted text-muted-foreground'}`}>
                            {statusConfig[archive.status]?.label || archive.status}
                        </span>
                        <Link href={`/admin/guarded-archives/${archive.id}/edit`}
                            className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all"
                        >
                            <Edit className="size-3.5" /> Edit
                        </Link>
                        {canDelete && (
                            <button
                                type="button"
                                onClick={handleDelete}
                                className="text-error hover:bg-lighterror inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all"
                            >
                                <Trash2 className="size-3.5" /> Hapus
                            </button>
                        )}
                    </div>
                </div>

                <FlashMessages />

                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center justify-between">
                            {statusSteps.map((step, idx) => {
                                const isActive = idx <= currentStep;
                                const isCurrent = idx === currentStep;
                                return (
                                    <div key={step.key} className={`flex flex-col items-center gap-2 ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                                        <div className={`relative flex size-10 items-center justify-center rounded-full border-2 transition-all ${isActive ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/30 bg-card'}`}>
                                            <Icon icon={step.icon} className="size-5" />
                                            {isActive && idx < statusSteps.length - 1 && (
                                                <div className={`absolute -right-[calc(50%+1rem)] top-1/2 h-0.5 w-[calc(100%+2rem)] ${idx < currentStep ? 'bg-primary' : 'bg-muted-foreground/20'}`} />
                                            )}
                                        </div>
                                        <div className="text-center">
                                            <p className={`text-sm font-medium ${isCurrent ? 'text-primary' : ''}`}>{step.label}</p>
                                            <p className="text-muted-foreground mt-0.5 hidden text-xs lg:block">{step.desc}</p>
                                        </div>
                                        {isCurrent && (
                                            <span className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-[10px] font-semibold">Saat Ini</span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </CardBox>

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2 space-y-6">
                        <CardBox title="Informasi Arsip">
                            <div className="p-6">
                                <dl className="space-y-3 text-sm">
                                    {[
                                        ['Nomor Arsip', archive.archive?.nomor_arsip],
                                        ['Judul Arsip', archive.archive?.judul_arsip],
                                        ['Klasifikasi', archive.archive?.classification?.nama_klasifikasi],
                                        ['Unit', archive.archive?.unit?.nama_unit],
                                        ['Kategori', kategoriLabels[archive.kategori] || archive.kategori],
                                    ].map(([label, value]) => (
                                        <div key={label as string} className="flex justify-between gap-4">
                                            <dt className="text-muted-foreground shrink-0">{label}</dt>
                                            <dd className="text-right font-medium">{value ?? <span className="text-muted-foreground/40">&mdash;</span>}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </div>
                        </CardBox>

                        <CardBox title="Data Register">
                            <div className="p-6">
                                <dl className="space-y-3 text-sm">
                                    {[
                                        ['Unit Pengolah', archive.unit_pengolah],
                                        ['Dasar Penetapan', archive.dasar_penetapan],
                                        ['Diidentifikasi oleh', archive.creator?.name],
                                        ['Tgl Identifikasi', archive.tgl_identifikasi ? formatDate(archive.tgl_identifikasi) : null],
                                        ['Tgl Pemberkasan', archive.tgl_pemberkasan ? formatDate(archive.tgl_pemberkasan) : null],
                                        ['Tgl Pelaporan', archive.tgl_pelaporan ? formatDate(archive.tgl_pelaporan) : null],
                                        ['Tgl Penyerahan', archive.tgl_penyerahan ? formatDate(archive.tgl_penyerahan) : null],
                                    ].map(([label, value]) => (
                                        <div key={label as string} className="flex justify-between gap-4">
                                            <dt className="text-muted-foreground shrink-0">{label}</dt>
                                            <dd className={`text-right font-medium ${!value ? 'text-muted-foreground/40' : ''}`}>{value ?? <span>&mdash;</span>}</dd>
                                        </div>
                                    ))}
                                    {archive.keterangan && (
                                        <div className="flex justify-between gap-4">
                                            <dt className="text-muted-foreground shrink-0">Keterangan</dt>
                                            <dd className="text-right text-sm">{archive.keterangan}</dd>
                                        </div>
                                    )}
                                </dl>
                            </div>
                        </CardBox>
                    </div>

                    <div className="space-y-6">
                        {archive.status === 'identified' && (
                            <CardBox title="Pemberkasan" subtitle="Lanjutkan ke tahap pemberkasan">
                                <div className="p-6">
                                    <p className="text-muted-foreground mb-4 text-xs">Arsip terjaga ini sudah teridentifikasi. Lanjutkan ke tahap pemberkasan (filing).</p>
                                    <button onClick={handleFiled}
                                        className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95"
                                    >
                                        <FileText className="size-4" /> Susun Berkas (Tersusun)
                                    </button>
                                </div>
                            </CardBox>
                        )}

                        {archive.status === 'filed' && (
                            <CardBox title="Upload Dokumen Pelaporan" subtitle="Upload daftar berkas dan daftar isi berkas">
                                <form onSubmit={handleReport} className="p-6 space-y-5">
                                    <div className="space-y-2">
                                        <label className="text-foreground text-sm font-medium">Daftar Berkas <span className="text-error">*</span></label>
                                        <input type="file" name="dokumen_pelaporan[daftar_berkas]" required
                                            className="rounded-md border border-input bg-transparent dark:bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary dark:focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-xs file:font-medium file:text-primary" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-foreground text-sm font-medium">Daftar Isi Berkas <span className="text-error">*</span></label>
                                        <input type="file" name="dokumen_pelaporan[daftar_isi_berkas]" required
                                            className="rounded-md border border-input bg-transparent dark:bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary dark:focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-xs file:font-medium file:text-primary" />
                                    </div>
                                    <button type="submit"
                                        className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95"
                                    >
                                        <Upload className="size-4" /> Upload & Laporkan
                                    </button>
                                </form>
                            </CardBox>
                        )}

                        {archive.status === 'reported' && (
                            <CardBox title="Penyerahan ke ANRI">
                                <div className="p-6 space-y-5">
                                    {archive.dokumen_pelaporan && (
                                        <div>
                                            <p className="text-foreground text-sm font-medium mb-2">Dokumen Pelaporan:</p>
                                            <div className="flex flex-wrap gap-3">
                                                {archive.dokumen_pelaporan.daftar_berkas && (
                                                    <a href={archive.dokumen_pelaporan.daftar_berkas} target="_blank"
                                                        className="bg-primary/5 hover:bg-primary/10 text-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all">
                                                        <Icon icon="solar:file-linear" className="size-4" /> Daftar Berkas
                                                    </a>
                                                )}
                                                {archive.dokumen_pelaporan.daftar_isi_berkas && (
                                                    <a href={archive.dokumen_pelaporan.daftar_isi_berkas} target="_blank"
                                                        className="bg-primary/5 hover:bg-primary/10 text-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all">
                                                        <Icon icon="solar:file-linear" className="size-4" /> Daftar Isi Berkas
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {!showSubmitForm ? (
                                        <button onClick={() => setShowSubmitForm(true)}
                                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95"
                                        >
                                            <CheckCircle className="size-4" /> Proses Penyerahan ke ANRI
                                        </button>
                                    ) : (
                                        <form onSubmit={handleSubmit} className="space-y-5 border-t pt-5">
                                            <div className="space-y-2">
                                                <label className="text-foreground text-sm font-medium">Nomor BA Penyerahan <span className="text-error">*</span></label>
                                                <input type="text" name="nomor_ba_penyerahan" required placeholder="contoh: BA-001/ANRI/2025"
                                                    className="rounded-md border border-input bg-transparent dark:bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary dark:focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent" />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-foreground text-sm font-medium">File BA Penyerahan (PDF)</label>
                                                <input type="file" name="file_ba_penyerahan" accept=".pdf"
                                                    className="rounded-md border border-input bg-transparent dark:bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary dark:focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-xs file:font-medium file:text-primary" />
                                            </div>
                                            <div className="flex gap-3">
                                                <button type="submit"
                                                    className="bg-success text-success-foreground hover:bg-success/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95"
                                                >
                                                    <CheckCircle className="size-4" /> Serahkan ke ANRI
                                                </button>
                                                <button type="button" onClick={() => setShowSubmitForm(false)}
                                                    className="hover:bg-lightprimary text-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all">
                                                    Batal
                                                </button>
                                            </div>
                                        </form>
                                    )}
                                </div>
                            </CardBox>
                        )}

                        {archive.status === 'submitted' && (
                            <CardBox title="Telah Diserahkan ke ANRI">
                                <div className="p-6 space-y-4">
                                    <div className="bg-lightsuccess text-success flex items-center gap-2 rounded-lg p-4 text-sm font-medium">
                                        <CheckCircle className="size-5" /> Arsip terjaga ini telah diserahkan ke ANRI
                                    </div>
                                    {archive.dokumen_pelaporan && (
                                        <div>
                                            <p className="text-foreground text-sm font-medium mb-2">Dokumen Pelaporan:</p>
                                            <div className="flex flex-wrap gap-3">
                                                {archive.dokumen_pelaporan.daftar_berkas && (
                                                    <a href={archive.dokumen_pelaporan.daftar_berkas} target="_blank"
                                                        className="bg-primary/5 hover:bg-primary/10 text-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all">
                                                        <Icon icon="solar:file-linear" className="size-4" /> Daftar Berkas
                                                    </a>
                                                )}
                                                {archive.dokumen_pelaporan.daftar_isi_berkas && (
                                                    <a href={archive.dokumen_pelaporan.daftar_isi_berkas} target="_blank"
                                                        className="bg-primary/5 hover:bg-primary/10 text-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all">
                                                        <Icon icon="solar:file-linear" className="size-4" /> Daftar Isi Berkas
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                    <dl className="grid grid-cols-2 gap-4 text-sm">
                                        <div><dt className="text-muted-foreground">No. BA Penyerahan</dt><dd className="font-medium">{archive.nomor_ba_penyerahan ?? '-'}</dd></div>
                                        <div><dt className="text-muted-foreground">Tgl Penyerahan</dt><dd className="font-medium">{archive.tgl_penyerahan ? formatDate(archive.tgl_penyerahan) : '-'}</dd></div>
                                    </dl>
                                    {archive.file_ba_penyerahan && (
                                        <a href={archive.file_ba_penyerahan} target="_blank"
                                            className="bg-primary/5 hover:bg-primary/10 text-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all">
                                            <Icon icon="solar:file-linear" className="size-4" /> Download BA Penyerahan
                                        </a>
                                    )}
                                </div>
                            </CardBox>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

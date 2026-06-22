import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Icon } from '@iconify/react';
import { BookOpen, Eye, FileText, HelpCircle, Info, Pencil, Plus, Search, ShieldAlert, ShieldCheck, Trash2, X } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip Vital', href: '/admin/vital-archives' },
    { title: 'Daftar Arsip Vital', href: '/admin/vital-archives' },
];

const statusConfig: Record<string, { label: string; classes: string }> = {
    verified: { label: 'Terverifikasi', classes: 'bg-lightsuccess text-success' },
    pending: { label: 'Pending', classes: 'bg-lightwarning text-warning' },
};

interface Filters {
    search?: string;
    verified?: string;
}

const protectionMethods = [
    { value: 'duplication', label: 'Duplikasi', desc: 'Salinan cadangan di lokasi berbeda' },
    { value: 'dispersal', label: 'Dispersal', desc: 'Penyebaran lokasi penyimpanan' },
    { value: 'digitization', label: 'Digitalisasi', desc: 'Alih media ke format digital' },
    { value: 'insurance', label: 'Asuransi', desc: 'Perlindungan melalui asuransi' },
    { value: 'special_storage', label: 'Penyimpanan Khusus', desc: 'Brankas / ruang khusus' },
];

export default function VitalArchivesIndex({ registers, stats, filters = {} }: { registers: any; stats: any; filters?: Filters }) {
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [showHelp, setShowHelp] = useState(false);

    function applyFilter(key: string, value: string) {
        router.get('/admin/vital-archives', { ...filters, [key]: value || undefined, page: 1 }, { preserveState: true, replace: true });
    }

    const statCards = [
        { key: 'total', label: 'Total Register', value: stats.total, icon: 'solar:document-text-linear', text: 'text-primary', bg: 'from-primary/20 to-primary/5' },
        { key: 'verified', label: 'Terverifikasi', value: stats.verified, icon: 'solar:shield-check-linear', text: 'text-success', bg: 'from-success/20 to-success/5' },
        { key: 'pending', label: 'Pending', value: stats.pending, icon: 'solar:clock-circle-linear', text: 'text-warning', bg: 'from-warning/20 to-warning/5' },
        { key: 'need_evaluation', label: 'Perlu Evaluasi', value: stats.need_evaluation, icon: 'solar:bell-linear', text: 'text-error', bg: 'from-error/20 to-error/5' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Daftar Arsip Vital" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                    <Icon icon="solar:shield-star-linear" className="size-7" />
                                </span>
                                <div>
                                    <h1 className="card-title text-xl">Daftar Arsip Vital</h1>
                                    <p className="text-muted-foreground mt-0.5 text-xs">Register arsip vital berdasarkan KMA 609 Tahun 2024</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => setShowHelp(true)} className="hover:bg-muted inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors">
                                    <HelpCircle className="size-4" /> Bantuan
                                </button>
                                <button onClick={() => { const f = document.createElement('form'); f.method = 'POST'; f.action = '/admin/vital-archives/export/pdf'; f.target = '_blank'; const i = document.createElement('input'); i.name = '_token'; i.value = document.querySelector('meta[name=csrf-token]')?.getAttribute('content') ?? ''; f.appendChild(i); document.body.appendChild(f); f.submit(); f.remove(); }} className="hover:bg-muted inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors cursor-pointer">
                                    <Icon icon="solar:file-text-linear" className="size-4" /> PDF
                                </button>
                                <a href="/admin/vital-archives/export/excel" target="_blank" className="hover:bg-muted inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors">
                                    <Icon icon="solar:file-text-linear" className="size-4" /> Excel
                                </a>
                                <Link href="/admin/vital-archives/create" className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all">
                                    <Plus className="size-4" /> Tambah Register
                                </Link>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages />

                <div className="grid gap-[30px] sm:grid-cols-2 lg:grid-cols-4">
                    {statCards.map((card) => (
                        <div key={card.key} className="border-ld/60 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                            <div className={`absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50 ${card.bg}`} />
                            <div className="relative z-10 flex items-center justify-between">
                                <div>
                                    <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{card.label}</p>
                                    <p className={`mt-1 text-2xl font-bold tracking-tight ${card.text}`}>{card.value}</p>
                                </div>
                                <span className={`flex size-12 items-center justify-center rounded-lg bg-gradient-to-br ${card.bg}`}>
                                    <Icon icon={card.icon} className={`size-6 ${card.text}`} />
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                <CardBox>
                    <div className="p-6">
                        <div className="mb-4 flex flex-wrap items-center gap-3">
                            <div className="relative max-w-sm min-w-[200px] flex-1">
                                <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="Cari nomor register / arsip..."
                                    defaultValue={filters?.search ?? ''}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') applyFilter('search', (e.target as HTMLInputElement).value);
                                    }}
                                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-9 w-full rounded-lg border py-2 pr-3 pl-9 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                />
                            </div>
                            <select
                                value={filters?.verified ?? ''}
                                onChange={(e) => applyFilter('verified', e.target.value)}
                                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-9 w-40 rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                            >
                                <option value="">Semua Status</option>
                                <option value="yes">Terverifikasi</option>
                                <option value="no">Pending</option>
                            </select>
                        </div>

                        {registers.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-ld border-b">
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">No</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">No. Register</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Judul Arsip</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Unit Pengolah</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Jenis / Series</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Media</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Status</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-ld divide-y">
                                        {registers.data.map((r: any, i: number) => (
                                            <tr key={r.id} className="hover:bg-muted/20 transition-colors">
                                                <td className="text-muted-foreground px-6 py-3.5 text-xs">{registers.from + i}</td>
                                                <td className="px-6 py-3.5"><code className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">{r.nomor_register}</code></td>
                                                <td className="px-6 py-3.5"><Link href={`/admin/vital-archives/${r.id}`} className="hover:text-primary font-medium transition-colors">{r.archive?.judul_arsip ?? '-'}</Link></td>
                                                <td className="px-6 py-3.5">{r.unit_pengolah}</td>
                                                <td className="px-6 py-3.5 max-w-[180px] truncate">{r.jenis_item_series}</td>
                                                <td className="px-6 py-3.5">{r.media_simpan}</td>
                                                <td className="px-6 py-3.5">
                                                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${r.verified_at ? statusConfig.verified.classes : statusConfig.pending.classes}`}>
                                                        {r.verified_at ? statusConfig.verified.label : statusConfig.pending.label}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-3.5 text-right">
                                                    <TooltipProvider>
                                                        <div className="inline-flex items-center gap-1">
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <Link href={`/admin/vital-archives/${r.id}`} className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium text-info transition-colors">
                                                                        <Eye className="size-4" />
                                                                    </Link>
                                                                </TooltipTrigger>
                                                                <TooltipContent><p>Lihat Detail</p></TooltipContent>
                                                            </Tooltip>
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <Link href={`/admin/vital-archives/${r.id}/edit`} className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium transition-colors">
                                                                        <Pencil className="size-4" />
                                                                    </Link>
                                                                </TooltipTrigger>
                                                                <TooltipContent><p>Edit</p></TooltipContent>
                                                            </Tooltip>
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <button onClick={() => setDeleteId(r.id)} className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium text-red-600 transition-colors">
                                                                        <Trash2 className="size-4" />
                                                                    </button>
                                                                </TooltipTrigger>
                                                                <TooltipContent><p>Hapus</p></TooltipContent>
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
                            <EmptyState title="Belum ada register arsip vital" description="Daftar arsip vital masih kosong. Tambah register baru melalui tombol di atas." />
                        )}
                    </div>
                </CardBox>

                {registers.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Menampilkan {registers.from}-{registers.to} dari {registers.total}</span>
                        <div className="flex gap-2">
                            {Array.from({ length: registers.last_page }, (_, i) => i + 1).map((page) => {
                                const params = new URLSearchParams();
                                params.set('page', String(page));
                                if (filters.search) params.set('search', filters.search);
                                if (filters.verified) params.set('verified', filters.verified);
                                return (
                                    <Link key={page} href={`/admin/vital-archives?${params.toString()}`}
                                        className={`active:bg-primary inline-flex h-8 w-8 items-center justify-center rounded-md text-sm ${page === registers.current_page ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
                                    >
                                        {page}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {showHelp && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={() => setShowHelp(false)}>
                    <div className="bg-background relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl shadow-xl" onClick={(e) => e.stopPropagation()}>
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-inherit px-5 py-3">
                            <h3 className="flex items-center gap-2 text-sm font-semibold">
                                <BookOpen className="size-4 text-primary" /> Panduan KMA 609
                            </h3>
                            <button onClick={() => setShowHelp(false)} className="hover:bg-muted rounded-md p-1 transition-colors"><X className="size-4" /></button>
                        </div>
                        <div className="space-y-4 p-5 text-justify text-xs text-muted-foreground">
                            <div>
                                <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                    <ShieldAlert className="size-3.5 text-purple-600" />
                                    Apa Itu Arsip Vital?
                                </h4>
                                <p>Arsip vital adalah arsip yang keberadaannya merupakan persyaratan dasar bagi kelangsungan operasional organisasi, tidak dapat diperbaharui, dan tidak tergantikan apabila rusak/hilang. <span className="text-muted-foreground/60">(KMA 609/2024 BAB I huruf E poin 7)</span></p>
                            </div>

                            <div>
                                <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                    <FileText className="size-3.5 text-info" />
                                    Contoh Arsip Vital
                                </h4>
                                <div className="space-y-3">
                                    <div>
                                        <p className="mb-1.5 text-xs font-semibold text-foreground">1. Satuan Kerja Vertikal</p>
                                        <ul className="space-y-1">
                                            {[
                                                'Kebijakan strategis, selama masih berlaku',
                                                'Arsip asset negara (sertifikat tanah, BPKB, gambar gedung, blueprint, dll)',
                                                'Berkas perkara pengadilan',
                                                'Berkas perseorangan pegawai',
                                                'Arsip hak paten dan copyright',
                                                'Berkas perkawinan',
                                                'Berkas pendirian/akta pendirian/surat keterangan pendirian satuan kerja',
                                                'Manuskrip dan tanda tashih Al-Quran',
                                                'Sertifikat akreditasi lembaga',
                                                'Sertifikat halal',
                                                'Surat Tanda Tamat Pendidikan dan Latihan (STTPL)',
                                            ].map((item) => (
                                                <li key={item} className="flex items-start gap-1.5">
                                                    <span className="mt-1 block size-1 shrink-0 rounded-full bg-info" />
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div>
                                        <p className="mb-1.5 text-xs font-semibold text-foreground">2. Perguruan Tinggi Keagamaan Negeri (PTKN) dan Madrasah</p>
                                        <ul className="space-y-1">
                                            {[
                                                'Arsip kemahasiswaan/siswa',
                                                'Hasil penelitian inovatif',
                                                'Registrasi mahasiswa/siswa',
                                                'Penomoran/registrasi ijazah',
                                            ].map((item) => (
                                                <li key={item} className="flex items-start gap-1.5">
                                                    <span className="mt-1 block size-1 shrink-0 rounded-full bg-info" />
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t pt-3">
                                <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                    <BookOpen className="size-3.5 text-primary" />
                                    Petunjuk Pengisian
                                </h4>
                                <div className="space-y-2.5">
                                    <div><span className="font-medium text-foreground">Nomor: </span>Nomor urut register arsip vital (per unit pengolah). Diisi dengan angka.</div>
                                    <div><span className="font-medium text-foreground">Jenis/Series: </span>Jenis atau seri arsip beserta uraian itemnya, misal: "SK Pegawai — SK CPNS a.n. Andi"</div>
                                    <div><span className="font-medium text-foreground">Media Simpan: </span>Jenis media penyimpanan arsip, misal: Kertas, Mikrofilm, Digital</div>
                                    <div><span className="font-medium text-foreground">Volume: </span>Kuantitas fisik arsip, misal: "2 Boks", "3 Berkas", "1 Dokumen"</div>
                                    <div><span className="font-medium text-foreground">Periode/Kurun Waktu: </span>Rentang tahun arsip dibuat (tahun awal s.d. akhir)</div>
                                    <div><span className="font-medium text-foreground">Jangka Simpan: </span>Berapa lama arsip harus disimpan, misal: "Selama Gedung masih ada"</div>
                                    <div><span className="font-medium text-foreground">Status Hukum: </span>Status keaslian arsip: Asli / Salinan / Fotokopi</div>
                                    <div><span className="font-medium text-foreground">Lokasi Simpan: </span>Unit/bagian tempat arsip disimpan, misal: "Bagian Tata Usaha"</div>
                                    <div><span className="font-medium text-foreground">Sarana Simpan: </span>Fasilitas penyimpanan, misal: "Lemari Tahan Api / Brankas"</div>
                                </div>
                            </div>

                            <div className="border-t pt-3">
                                <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                    <ShieldCheck className="size-3.5 text-success" />
                                    Metode Perlindungan
                                </h4>
                                <ul className="space-y-1">
                                    {protectionMethods.map((m) => (
                                        <li key={m.value} className="flex items-start gap-1.5">
                                            <span className="mt-1 block size-1 shrink-0 rounded-full bg-success" />
                                            <span><strong>{m.label}:</strong> {m.desc}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="bg-muted/30 rounded-md border p-3">
                                <p className="flex items-start gap-1.5 text-xs italic">
                                    <Info className="mt-0.5 size-3 shrink-0" />
                                    Arsip yang telah didaftarkan sebagai arsip vital tidak dapat diusulkan penyusutan (KMA 609).
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <ConfirmDialog
                open={deleteId !== null}
                onClose={() => setDeleteId(null)}
                onConfirm={() => { if (deleteId) { router.delete(`/admin/vital-archives/${deleteId}`); setDeleteId(null); } }}
                title="Hapus Register Arsip Vital"
                message="Apakah Anda yakin ingin menghapus register ini? Data yang sudah diverifikasi tidak dapat dihapus."
                confirmLabel="Ya, hapus"
                cancelLabel="Batal"
            />
        </AppLayout>
    );
}

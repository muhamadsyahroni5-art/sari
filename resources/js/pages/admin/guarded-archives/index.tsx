import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Icon } from '@iconify/react';
import { BookOpen, Eye, FileText, HelpCircle, Info, Plus, Search, ShieldAlert, X } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip Terjaga', href: '/admin/guarded-archives' },
    { title: 'Daftar Arsip Terjaga', href: '/admin/guarded-archives' },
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

const statusConfig: Record<string, { label: string; classes: string }> = {
    identified: { label: 'Teridentifikasi', classes: 'bg-lightprimary text-primary' },
    filed: { label: 'Tersusun', classes: 'bg-lightinfo text-info' },
    reported: { label: 'Terdokumentasi', classes: 'bg-lightwarning text-warning' },
    submitted: { label: 'Terserahkan', classes: 'bg-lightsuccess text-success' },
};

const KATEGORI_OPTIONS = [
    { value: '', label: 'Semua Kategori' },
    ...Object.entries(kategoriLabels).map(([k, v]) => ({ value: k, label: v })),
];

const STATUS_OPTIONS = [
    { value: '', label: 'Semua Status' },
    ...Object.entries(statusConfig).map(([k, v]) => ({ value: k, label: v.label })),
];

interface Filters {
    search?: string;
    kategori?: string;
    status?: string;
}

export default function GuardedArchivesIndex({ archives, stats, filters = {} }: { archives: any; stats: any; filters?: Filters }) {
    const [showHelp, setShowHelp] = useState(false);

    function applyFilter(key: string, value: string) {
        router.get('/admin/guarded-archives', { ...filters, [key]: value || undefined, page: 1 }, { preserveState: true, replace: true });
    }

    const statCards = [
        { key: 'total', label: 'Total', value: stats.total, icon: 'solar:archive-linear', text: 'text-primary', bg: 'from-primary/20 to-primary/5' },
        { key: 'identified', label: 'Teridentifikasi', value: stats.identified, icon: 'solar:document-linear', text: 'text-primary', bg: 'from-primary/20 to-primary/5' },
        { key: 'filed', label: 'Tersusun', value: stats.filed, icon: 'solar:file-text-linear', text: 'text-info', bg: 'from-info/20 to-info/5' },
        { key: 'reported', label: 'Terdokumentasi', value: stats.reported, icon: 'solar:document-text-linear', text: 'text-warning', bg: 'from-warning/20 to-warning/5' },
        { key: 'submitted', label: 'Terserahkan', value: stats.submitted, icon: 'solar:shield-check-linear', text: 'text-success', bg: 'from-success/20 to-success/5' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Daftar Arsip Terjaga" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                    <Icon icon="solar:lock-linear" className="size-7" />
                                </span>
                                <div>
                                    <h1 className="card-title text-xl">Daftar Arsip Terjaga</h1>
                                    <p className="text-muted-foreground mt-0.5 text-xs">Arsip terjaga berdasarkan KMA 609 Tahun 2024</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => setShowHelp(true)} className="hover:bg-muted inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors">
                                    <HelpCircle className="size-4" /> Bantuan
                                </button>
                                <button onClick={() => { const f = document.createElement('form'); f.method = 'POST'; f.action = '/admin/guarded-archives/export/pdf'; f.target = '_blank'; const i = document.createElement('input'); i.name = '_token'; i.value = document.querySelector('meta[name=csrf-token]')?.getAttribute('content') ?? ''; f.appendChild(i); document.body.appendChild(f); f.submit(); f.remove(); }} className="hover:bg-muted inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors cursor-pointer">
                                    <Icon icon="solar:file-text-linear" className="size-4" /> PDF
                                </button>
                                <a href="/admin/guarded-archives/export/excel" target="_blank" className="hover:bg-muted inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors">
                                    <Icon icon="solar:file-text-linear" className="size-4" /> Excel
                                </a>
                                <Link href="/admin/guarded-archives/create" className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all">
                                    <Plus className="size-4" /> Identifikasi Baru
                                </Link>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages />

                <div className="grid gap-[30px] sm:grid-cols-2 lg:grid-cols-5">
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
                                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border py-2 pr-3 pl-9 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                />
                            </div>
                            <select value={filters?.kategori ?? ''} onChange={(e) => applyFilter('kategori', e.target.value)}
                                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-44 rounded-lg border px-3 py-2 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none">
                                {KATEGORI_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                            <select value={filters?.status ?? ''} onChange={(e) => applyFilter('status', e.target.value)}
                                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-40 rounded-lg border px-3 py-2 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none">
                                {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                        </div>

                        {archives.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-ld border-b">
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">No</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">No. Register</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Kategori</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Judul Arsip</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Unit Pengolah</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Status</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Tgl Identifikasi</th>
                                            <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-ld divide-y">
                                        {archives.data.map((a: any, i: number) => (
                                            <tr key={a.id} className="hover:bg-muted/20 transition-colors">
                                                <td className="text-muted-foreground px-6 py-3.5 text-xs">{archives.from + i}</td>
                                                <td className="px-6 py-3.5"><code className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">{a.nomor_register}</code></td>
                                                <td className="px-6 py-3.5"><span className="border-ld text-muted-foreground inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium">{kategoriLabels[a.kategori] || a.kategori}</span></td>
                                                <td className="px-6 py-3.5"><Link href={`/admin/guarded-archives/${a.id}`} className="hover:text-primary font-medium transition-colors">{a.archive?.judul_arsip ?? '-'}</Link></td>
                                                <td className="px-6 py-3.5">{a.unit_pengolah}</td>
                                                <td className="px-6 py-3.5">
                                                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusConfig[a.status]?.classes || 'bg-muted text-muted-foreground'}`}>
                                                        {statusConfig[a.status]?.label || a.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-3.5 text-xs">{a.tgl_identifikasi ?? <span className="text-muted-foreground/40">&mdash;</span>}</td>
                                                <td className="px-6 py-3.5 text-right">
                                                    <TooltipProvider>
                                                        <div className="inline-flex items-center gap-1">
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <Link href={`/admin/guarded-archives/${a.id}`} className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium text-info transition-colors">
                                                                        <Eye className="size-4" />
                                                                    </Link>
                                                                </TooltipTrigger>
                                                                <TooltipContent><p>Lihat Detail</p></TooltipContent>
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
                            <EmptyState title="Belum ada arsip terjaga" description="Identifikasi arsip terjaga pertama melalui tombol di atas." />
                        )}
                    </div>
                </CardBox>

                {archives.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Menampilkan {archives.from}-{archives.to} dari {archives.total}</span>
                        <div className="flex gap-2">
                            {Array.from({ length: archives.last_page }, (_, i) => i + 1).map((page) => {
                                const params = new URLSearchParams();
                                params.set('page', String(page));
                                if (filters.search) params.set('search', filters.search);
                                if (filters.kategori) params.set('kategori', filters.kategori);
                                if (filters.status) params.set('status', filters.status);
                                return (
                                    <Link key={page} href={`/admin/guarded-archives?${params.toString()}`}
                                        className={`active:bg-primary inline-flex h-8 w-8 items-center justify-center rounded-md text-sm ${page === archives.current_page ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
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
                                    Apa Itu Arsip Terjaga?
                                </h4>
                                <p>Arsip terjaga adalah arsip yang berkaitan dengan kependudukan, kewilayahan, kepulauan, perbatasan, perjanjian internasional, kontrak karya, dan masalah pemerintahan strategis yang harus dijaga keutuhan, keamanan, dan keselamatannya. <span className="text-muted-foreground/60">(KMA 609/2024 BAB I huruf E poin 8)</span></p>
                            </div>

                            <div>
                                <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                    <FileText className="size-3.5 text-info" />
                                    Kategori Arsip Terjaga
                                </h4>
                                <p className="mb-2">Berdasarkan Pasal 12 KMA 609/2024, terdapat 7 kategori arsip terjaga:</p>
                                <ol className="space-y-1.5 list-decimal list-inside marker:text-info">
                                    <li><span className="text-foreground font-medium">Kependudukan</span> — data kependudukan dan capaian program</li>
                                    <li><span className="text-foreground font-medium">Kewilayahan</span> — data dan informasi kewilayahan</li>
                                    <li><span className="text-foreground font-medium">Kepulauan</span> — data dan informasi kepulauan</li>
                                    <li><span className="text-foreground font-medium">Perbatasan</span> — data dan informasi perbatasan</li>
                                    <li><span className="text-foreground font-medium">Perjanjian Internasional</span> — dokumen perjanjian dengan pihak asing</li>
                                    <li><span className="text-foreground font-medium">Kontrak Karya</span> — dokumen perjanjian karya</li>
                                    <li><span className="text-foreground font-medium">Masalah Pemerintahan Strategis</span> — kebijakan strategis pemerintahan</li>
                                </ol>
                            </div>

                            <div className="border-t pt-3">
                                <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                    <BookOpen className="size-3.5 text-primary" />
                                    Petunjuk Pengisian
                                </h4>
                                <div className="space-y-2.5">
                                    <div><span className="font-medium text-foreground">Arsip: </span>Pilih arsip yang akan diidentifikasi. Hanya arsip yang belum teridentifikasi sebagai arsip terjaga yang ditampilkan.</div>
                                    <div><span className="font-medium text-foreground">Kategori: </span>Pilih salah satu dari 7 kategori arsip terjaga sesuai Pasal 12 KMA 609.</div>
                                    <div><span className="font-medium text-foreground">Unit Pengolah: </span>Unit penanggung jawab arsip. Terisi otomatis dari unit Anda jika tersedia.</div>
                                    <div><span className="font-medium text-foreground">Dasar Penetapan: </span>Dasar hukum atau pertimbangan yang digunakan untuk menetapkan arsip sebagai arsip terjaga.</div>
                                </div>
                            </div>

                            <div className="bg-warning/10 rounded-md border border-warning/20 p-3">
                                <p className="flex items-start gap-1.5 text-xs italic">
                                    <Info className="mt-0.5 size-3 shrink-0 text-warning" />
                                    Arsip terjaga yang telah diserahkan ke ANRI tidak dapat diubah kategorinya.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}

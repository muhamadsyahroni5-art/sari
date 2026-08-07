import EmptyState from '@/components/empty-state';
import CardBox from '@/components/shared/CardBox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/utils';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { Head, router, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';

const breadcrumbsMasuk: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/incoming-letters' },
    { title: 'Buku Agenda Surat Masuk', href: '/admin/agenda/surat-masuk' },
];

const breadcrumbsKeluar: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/outgoing-letters' },
    { title: 'Buku Agenda Surat Keluar', href: '/admin/agenda/surat-keluar' },
];

interface AgendaLetter {
    nomor_agenda: string | null;
    kode: string | null;
    isi_ringkas: string | null;
    asal_surat?: string | null;
    tujuan?: string | null;
    nomor_surat: string | null;
    tanggal_surat: string | null;
    tanggal_diterima?: string | null;
    penerima?: string | null;
}

interface AgendaProps {
    type: 'masuk' | 'keluar';
    letters: AgendaLetter[];
    filters: { dari_tanggal?: string; sampai_tanggal?: string };
}

export default function Agenda({ type, letters, filters }: AgendaProps) {
    const { flash } = usePage().props;
    const [dari, setDari] = useState(filters.dari_tanggal ?? '');
    const [sampai, setSampai] = useState(filters.sampai_tanggal ?? '');

    const baseUrl = type === 'masuk' ? '/admin/agenda/surat-masuk' : '/admin/agenda/surat-keluar';
    const exportBaseUrl = type === 'masuk' ? '/admin/agenda/surat-masuk/export/pdf' : '/admin/agenda/surat-keluar/export/pdf';
    const breadcrumbs = type === 'masuk' ? breadcrumbsMasuk : breadcrumbsKeluar;
    const flashError = (flash as { error?: string } | undefined)?.error;

    const rows = useMemo(() => {
        return letters.map((letter, index) => ({
            ...letter,
            index: index + 1,
        }));
    }, [letters]);

    function applyFilters() {
        router.get(baseUrl, { dari_tanggal: dari || undefined, sampai_tanggal: sampai || undefined }, { preserveState: true, replace: true });
    }

    function resetFilters() {
        setDari('');
        setSampai('');
        router.get(baseUrl, {}, { preserveState: true, replace: true });
    }

    function printPdf() {
        const params = new URLSearchParams();
        if (dari) params.set('dari_tanggal', dari);
        if (sampai) params.set('sampai_tanggal', sampai);
        const query = params.toString();

        window.open(query ? `${exportBaseUrl}?${query}` : exportBaseUrl, '_blank');
    }

    const headerCols =
        type === 'masuk'
            ? ['No', 'No Agenda', 'Nomor Surat', 'Isi Ringkas', 'Asal Surat', 'Kode', 'Tanggal Surat', 'Tanggal Diterima', 'Penerima']
            : ['No', 'No Agenda', 'Nomor Surat', 'Isi Ringkas', 'Tujuan', 'Kode', 'Tanggal Surat'];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={type === 'masuk' ? 'Buku Agenda Surat Masuk' : 'Buku Agenda Surat Keluar'} />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="flex flex-wrap items-center justify-between gap-4 p-6">
                        <div className="flex items-center gap-4">
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon={type === 'masuk' ? 'solar:letter-linear' : 'solar:send-square-linear'} className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Buku Agenda Surat {type === 'masuk' ? 'Masuk' : 'Keluar'}</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">
                                    Cetak buku agenda surat {type === 'masuk' ? 'masuk' : 'keluar'} berdasarkan rentang tanggal
                                </p>
                            </div>
                        </div>
                        <Button variant="primary" onClick={printPdf}>
                            <Icon icon="solar:printer-2-linear" className="mr-2 size-4" />
                            Cetak
                        </Button>
                    </div>

                    <div className="flex flex-wrap items-end gap-4 border-t border-dashed px-6 py-5">
                        <div className="flex flex-col gap-1">
                            <label className="text-muted-foreground text-xs font-medium">Dari Tanggal</label>
                            <div className="relative">
                                <input
                                    type="date"
                                    lang="id-ID"
                                    value={dari}
                                    onChange={(e) => setDari(e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-40 rounded-lg border py-2 pr-9 pl-3 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                />
                                <Icon icon="solar:calendar-linear" className="text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2" />
                            </div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-muted-foreground text-xs font-medium">Sampai Tanggal</label>
                            <div className="relative">
                                <input
                                    type="date"
                                    lang="id-ID"
                                    value={sampai}
                                    onChange={(e) => setSampai(e.target.value)}
                                    className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-40 rounded-lg border py-2 pr-9 pl-3 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                />
                                <Icon icon="solar:calendar-linear" className="text-muted-foreground absolute top-1/2 right-3 -translate-y-1/2" />
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button variant="primary" onClick={applyFilters}>
                                <Icon icon="solar:magnifer-linear" className="mr-2 size-4" />
                                Tampilkan
                            </Button>
                            <Button variant="soft" onClick={resetFilters}>
                                Reset
                            </Button>
                        </div>
                        <div className="ml-auto">
                            <Badge variant="soft" className="text-sm font-normal">
                                {letters.length} surat
                            </Badge>
                        </div>
                    </div>
                </CardBox>

                {flashError && <div className="bg-lighterror text-error rounded-lg border border-red-200 px-4 py-3 text-sm">{flashError}</div>}

                <CardBox>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="border-ld bg-muted/60">
                                    {headerCols.map((col) => (
                                        <TableHead key={col} className="py-3 text-center font-semibold whitespace-nowrap">
                                            {col}
                                        </TableHead>
                                    ))}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {rows.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={headerCols.length} className="h-40 p-0">
                                            <EmptyState title="Tidak ada data" description="Tidak ada surat pada rentang tanggal yang dipilih" />
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    rows.map((row) => (
                                        <TableRow key={row.index} className="border-ld">
                                            <TableCell className="py-2 text-center">{row.index}</TableCell>
                                            <TableCell className="py-2 text-center whitespace-nowrap">{row.nomor_agenda ?? '-'}</TableCell>
                                            <TableCell className="py-2 whitespace-nowrap">{row.nomor_surat ?? '-'}</TableCell>
                                            <TableCell className="min-w-40 py-2">{row.isi_ringkas ?? '-'}</TableCell>
                                            {type === 'masuk' ? (
                                                <TableCell className="min-w-36 py-2">{row.asal_surat ?? '-'}</TableCell>
                                            ) : (
                                                <TableCell className="min-w-36 py-2">{row.tujuan ?? '-'}</TableCell>
                                            )}
                                            <TableCell className="py-2 text-center whitespace-nowrap">{row.kode ?? '-'}</TableCell>
                                            <TableCell className="py-2 text-center whitespace-nowrap">{formatDate(row.tanggal_surat)}</TableCell>
                                            {type === 'masuk' && (
                                                <TableCell className="py-2 text-center whitespace-nowrap">
                                                    {formatDate(row.tanggal_diterima)}
                                                </TableCell>
                                            )}
                                            {type === 'masuk' && <TableCell className="py-2 whitespace-nowrap">{row.penerima ?? '-'}</TableCell>}
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                    {rows.length > 0 && (
                        <div className="border-ld flex justify-between gap-4 border-t px-6 py-6">
                            <p className="text-muted-foreground text-sm">Menampilkan {rows.length} surat</p>
                        </div>
                    )}
                </CardBox>
            </div>
        </AppLayout>
    );
}

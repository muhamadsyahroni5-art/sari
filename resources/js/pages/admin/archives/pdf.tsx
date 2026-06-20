import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { Printer } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

const STATUS_LABEL: Record<string, string> = {
    draft: 'Konsep',
    verification: 'Verifikasi',
    active: 'Aktif',
    inactive: 'Inaktif',
    vital: 'Vital',
    permanent: 'Permanen',
    destroyed: 'Musnah',
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip', href: '/admin/archives' },
    { title: 'Daftar Arsip', href: '/admin/archives' },
    { title: 'PDF', href: '' },
];

interface Classification {
    nama_klasifikasi: string;
    kode_klasifikasi: string;
}
interface Unit {
    nama_unit: string;
}
interface SecurityLevel {
    nama_tingkat: string;
}
interface Creator {
    name: string;
}
interface Verifier {
    name: string;
}
interface ArchiveFile {
    id: number;
    original_name: string;
    mime_type: string;
    file_size: number;
}
interface ArchiveTag {
    id: number;
    nama_tag: string;
}
interface StorageLocation {
    display_name: string;
    ruang: string | null;
    rak: string | null;
    box: string | null;
    map: string | null;
}
interface RetentionSchedule {
    retensi_aktif_tahun: number;
    retensi_inaktif_tahun: number;
    nasib_akhir: string;
    dasar_pertimbangan: string | null;
}

interface Archive {
    id: number;
    nomor_arsip: string;
    judul_arsip: string;
    uraian: string | null;
    keterangan: string | null;
    kode_klasifikasi: string;
    kode_unit: string;
    status: string;
    tahun: string;
    lokasi_fisik: string | null;
    nomor_boks: string | null;
    nomor_rak: string | null;
    jumlah_berkas: number;
    satuan: string;
    created_at: string;
    verified_by: number | null;
    verified_at: string | null;
    classification: Classification | null;
    unit: Unit | null;
    securityLevel: SecurityLevel | null;
    creator: Creator | null;
    verifier: Verifier | null;
    files: ArchiveFile[];
    tags: ArchiveTag[];
    storageLocation: StorageLocation | null;
    retentionSchedule: RetentionSchedule | null;
}

export default function ArchivesPdf({ archive }: { archive: Archive }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;

    function handlePrint() {
        window.print();
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Cetak Arsip" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="no-print flex items-center justify-between">
                    <h1 className="text-xl font-bold">Cetak Arsip</h1>
                    <button
                        onClick={handlePrint}
                        className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                    >
                        <Printer className="size-4" />
                        Cetak
                    </button>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <style>{`
                    @media print {
                        .no-print { display: none !important; }
                        body { font-size: 9pt; }
                        @page { margin: 18mm 14mm; }
                    }
                `}</style>

                <div className="mx-auto w-full max-w-4xl rounded-xl border p-8 print:border-0">
                    <div className="mb-4 border-b pb-3 text-center">
                        <h2 className="text-sm font-bold uppercase tracking-widest">Kartu Arsip</h2>
                        <p className="text-muted-foreground text-xs">{archive.nomor_arsip}</p>
                    </div>

                    <div className="mb-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70 bg-muted px-2 py-1">
                        Identitas Arsip
                    </div>
                    <table className="mb-3 w-full border-collapse text-xs">
                        <tbody>
                            <tr className="border">
                                <td className="w-1/4 bg-muted/50 px-3 py-1.5 font-semibold text-muted-foreground">Judul Arsip</td>
                                <td className="px-3 py-1.5">{archive.judul_arsip}</td>
                            </tr>
                            <tr className="border">
                                <td className="w-1/4 bg-muted/50 px-3 py-1.5 font-semibold text-muted-foreground">Nomor Arsip</td>
                                <td className="px-3 py-1.5">{archive.nomor_arsip}</td>
                            </tr>
                            <tr className="border">
                                <td className="w-1/4 bg-muted/50 px-3 py-1.5 font-semibold text-muted-foreground">Kode Klasifikasi</td>
                                <td className="px-3 py-1.5">
                                    {archive.kode_klasifikasi}
                                    {archive.classification && <span> — {archive.classification.nama_klasifikasi}</span>}
                                </td>
                            </tr>
                            <tr className="border">
                                <td className="w-1/4 bg-muted/50 px-3 py-1.5 font-semibold text-muted-foreground">Unit / Pengolah</td>
                                <td className="px-3 py-1.5">
                                    {archive.unit?.nama_unit ?? '-'}
                                    {archive.kode_unit && <span> ({archive.kode_unit})</span>}
                                </td>
                            </tr>
                            <tr className="border">
                                <td className="w-1/4 bg-muted/50 px-3 py-1.5 font-semibold text-muted-foreground">Tingkat Keamanan</td>
                                <td className="px-3 py-1.5">{archive.securityLevel?.nama_tingkat ?? '-'}</td>
                            </tr>
                            <tr className="border">
                                <td className="w-1/4 bg-muted/50 px-3 py-1.5 font-semibold text-muted-foreground">Status</td>
                                <td className="px-3 py-1.5">{STATUS_LABEL[archive.status] ?? archive.status}</td>
                            </tr>
                            <tr className="border">
                                <td className="w-1/4 bg-muted/50 px-3 py-1.5 font-semibold text-muted-foreground">Tahun Arsip</td>
                                <td className="px-3 py-1.5">{archive.tahun ?? '-'}</td>
                            </tr>
                        </tbody>
                    </table>

                    <div className="mb-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70 bg-muted px-2 py-1">
                        Fisik &amp; Penyimpanan
                    </div>
                    <table className="mb-3 w-full border-collapse text-xs">
                        <tbody>
                            <tr className="border">
                                <td className="w-1/4 bg-muted/50 px-3 py-1.5 font-semibold text-muted-foreground">Lokasi Penyimpanan</td>
                                <td className="px-3 py-1.5">
                                    {archive.storageLocation ? (
                                        <span>{archive.storageLocation.display_name}</span>
                                    ) : archive.lokasi_fisik ? (
                                        archive.lokasi_fisik
                                    ) : (
                                        '-'
                                    )}
                                </td>
                            </tr>
                            {(archive.nomor_boks || archive.nomor_rak) && (
                                <tr className="border">
                                    <td className="w-1/4 bg-muted/50 px-3 py-1.5 font-semibold text-muted-foreground">Boks / Rak</td>
                                    <td className="px-3 py-1.5">
                                        {archive.nomor_boks && <span>Boks {archive.nomor_boks}</span>}
                                        {archive.nomor_boks && archive.nomor_rak && <span> / </span>}
                                        {archive.nomor_rak && <span>Rak {archive.nomor_rak}</span>}
                                    </td>
                                </tr>
                            )}
                            <tr className="border">
                                <td className="w-1/4 bg-muted/50 px-3 py-1.5 font-semibold text-muted-foreground">Jumlah Berkas</td>
                                <td className="px-3 py-1.5">
                                    {archive.jumlah_berkas} {archive.satuan ?? 'Berkas'}
                                </td>
                            </tr>
                        </tbody>
                    </table>

                    {archive.retentionSchedule && (
                        <>
                            <div className="mb-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70 bg-muted px-2 py-1">
                                JRA — Jadwal Retensi Arsip
                            </div>
                            <table className="mb-3 w-full border-collapse text-xs">
                                <tbody>
                                    <tr className="border">
                                        <td className="w-1/4 bg-muted/50 px-3 py-1.5 font-semibold text-muted-foreground">Retensi Aktif</td>
                                        <td className="px-3 py-1.5">{archive.retentionSchedule.retensi_aktif_tahun} tahun</td>
                                    </tr>
                                    <tr className="border">
                                        <td className="w-1/4 bg-muted/50 px-3 py-1.5 font-semibold text-muted-foreground">Retensi Inaktif</td>
                                        <td className="px-3 py-1.5">{archive.retentionSchedule.retensi_inaktif_tahun} tahun</td>
                                    </tr>
                                    <tr className="border">
                                        <td className="w-1/4 bg-muted/50 px-3 py-1.5 font-semibold text-muted-foreground">Nasib Akhir</td>
                                        <td className="px-3 py-1.5 capitalize">{archive.retentionSchedule.nasib_akhir}</td>
                                    </tr>
                                    {archive.retentionSchedule.dasar_pertimbangan && (
                                        <tr className="border">
                                            <td className="w-1/4 bg-muted/50 px-3 py-1.5 font-semibold text-muted-foreground">Dasar Pertimbangan</td>
                                            <td className="px-3 py-1.5 italic">{archive.retentionSchedule.dasar_pertimbangan}</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </>
                    )}

                    <div className="mb-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70 bg-muted px-2 py-1">
                        Audit
                    </div>
                    <table className="mb-3 w-full border-collapse text-xs">
                        <tbody>
                            <tr className="border">
                                <td className="w-1/4 bg-muted/50 px-3 py-1.5 font-semibold text-muted-foreground">Dibuat Oleh</td>
                                <td className="px-3 py-1.5">{archive.creator?.name ?? '-'}</td>
                            </tr>
                            <tr className="border">
                                <td className="w-1/4 bg-muted/50 px-3 py-1.5 font-semibold text-muted-foreground">Tanggal Dibuat</td>
                                <td className="px-3 py-1.5">{formatDateTime(archive.created_at)}</td>
                            </tr>
                            {archive.verified_by && (
                                <tr className="border">
                                    <td className="w-1/4 bg-muted/50 px-3 py-1.5 font-semibold text-muted-foreground">Diverifikasi Oleh</td>
                                    <td className="px-3 py-1.5">{archive.verifier?.name ?? '-'}</td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    {archive.uraian && (
                        <>
                            <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70 bg-muted px-2 py-1">
                                Uraian
                            </div>
                            <p className="mb-3 px-2 text-xs leading-relaxed">{archive.uraian}</p>
                        </>
                    )}

                    {archive.keterangan && (
                        <>
                            <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70 bg-muted px-2 py-1">
                                Keterangan
                            </div>
                            <p className="mb-3 px-2 text-xs leading-relaxed">{archive.keterangan}</p>
                        </>
                    )}

                    {archive.tags.length > 0 && (
                        <>
                            <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70 bg-muted px-2 py-1">
                                Tag
                            </div>
                            <div className="mb-3 flex flex-wrap gap-1.5 px-2">
                                {archive.tags.map((tag) => (
                                    <span key={tag.id} className="bg-muted text-muted-foreground rounded px-2 py-0.5 text-[10px]">
                                        {tag.nama_tag}
                                    </span>
                                ))}
                            </div>
                        </>
                    )}

                    {archive.files.length > 0 && (
                        <>
                            <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70 bg-muted px-2 py-1">
                                File Digital
                            </div>
                            <table className="mb-3 w-full border-collapse text-xs">
                                <thead>
                                    <tr className="border bg-muted/30">
                                        <th className="w-[7%] px-3 py-1.5 text-left font-semibold">No</th>
                                        <th className="w-[51%] px-3 py-1.5 text-left font-semibold">Nama File</th>
                                        <th className="w-[24%] px-3 py-1.5 text-left font-semibold">Tipe</th>
                                        <th className="w-[18%] px-3 py-1.5 text-left font-semibold">Ukuran</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {archive.files.map((file, i) => (
                                        <tr key={file.id} className="border">
                                            <td className="px-3 py-1.5">{i + 1}</td>
                                            <td className="px-3 py-1.5">{file.original_name}</td>
                                            <td className="text-muted-foreground px-3 py-1.5">{file.mime_type}</td>
                                            <td className="text-muted-foreground px-3 py-1.5">{(file.file_size / 1024).toFixed(1)} KB</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </>
                    )}

                    <div className="mt-8 grid grid-cols-2 gap-8 text-center text-xs">
                        <div>
                            <p className="mb-2 font-semibold text-muted-foreground">Petugas,</p>
                            <p className="mt-12">{archive.creator?.name ?? '_______________'}</p>
                        </div>
                        <div>
                            <p className="mb-2 font-semibold text-muted-foreground">Mengetahui,</p>
                            <p className="mt-12">_______________</p>
                        </div>
                    </div>

                    <div className="mt-6 border-t pt-2 text-center text-[9px] text-muted-foreground/60">
                        Dicetak pada {new Date().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })} — {props.name as string}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

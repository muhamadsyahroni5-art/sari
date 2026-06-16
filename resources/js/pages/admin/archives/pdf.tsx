import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { Printer } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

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

interface Archive {
    id: number;
    nomor_arsip: string;
    judul_arsip: string;
    uraian: string | null;
    kode_klasifikasi: string;
    kode_unit: string;
    security_level_id: number;
    status: string;
    tahun: string;
    lokasi_fisik: string | null;
    nomor_boks: string | null;
    nomor_rak: string | null;
    jumlah_berkas: number;
    satuan: string;
    keterangan: string | null;
    created_by: number;
    verified_by: number | null;
    verified_at: string | null;
    created_at: string;
    updated_at: string;
    classification: Classification | null;
    unit: Unit | null;
    securityLevel: SecurityLevel | null;
    creator: Creator | null;
    verifier: Verifier | null;
    files: ArchiveFile[];
    tags: ArchiveTag[];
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

                <style>{`@media print { .no-print { display: none !important; } body { font-size: 12pt; } }`}</style>

                <div className="mx-auto w-full max-w-4xl rounded-xl border p-8">
                    <div className="mb-8 border-b pb-6 text-center">
                        <h2 className="text-xl font-bold uppercase">Kartu Arsip</h2>
                        <p className="text-muted-foreground text-sm">{archive.nomor_arsip}</p>
                    </div>

                    <div className="mb-6">
                        <div className="grid gap-6 sm:grid-cols-2">
                            <div>
                                <p className="text-muted-foreground text-xs">Judul Arsip</p>
                                <p className="text-base font-semibold">{archive.judul_arsip}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-xs">Status</p>
                                <p className="text-base font-semibold capitalize">{archive.status}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-xs">Klasifikasi</p>
                                <p className="text-sm font-medium">{archive.classification?.nama_klasifikasi ?? '-'}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-xs">Kode Klasifikasi</p>
                                <p className="text-sm font-medium">{archive.kode_klasifikasi}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-xs">Unit</p>
                                <p className="text-sm font-medium">{archive.unit?.nama_unit ?? '-'}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-xs">Tingkat Keamanan</p>
                                <p className="text-sm font-medium">{archive.securityLevel?.nama_tingkat ?? '-'}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-xs">Lokasi Fisik</p>
                                <p className="text-sm font-medium">{archive.lokasi_fisik ?? '-'}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-xs">Nomor Boks</p>
                                <p className="text-sm font-medium">{archive.nomor_boks ?? '-'}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-xs">Nomor Rak</p>
                                <p className="text-sm font-medium">{archive.nomor_rak ?? '-'}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-xs">Jumlah</p>
                                <p className="text-sm font-medium">
                                    {archive.jumlah_berkas ? `${archive.jumlah_berkas} ${archive.satuan ?? 'Berkas'}` : '-'}
                                </p>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-xs">Tahun</p>
                                <p className="text-sm font-medium">{archive.tahun ?? '-'}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-xs">Dibuat oleh</p>
                                <p className="text-sm font-medium">{archive.creator?.name ?? '-'}</p>
                            </div>
                            {archive.verified_by && (
                                <div>
                                    <p className="text-muted-foreground text-xs">Diverifikasi oleh</p>
                                    <p className="text-sm font-medium">{archive.verifier?.name ?? '-'}</p>
                                </div>
                            )}
                            {archive.verified_at && (
                                <div>
                                    <p className="text-muted-foreground text-xs">Tgl Verifikasi</p>
                                    <p className="text-sm font-medium">{archive.verified_at}</p>
                                </div>
                            )}
                            <div>
                                <p className="text-muted-foreground text-xs">Tanggal Dibuat</p>
                                <p className="text-sm font-medium">{formatDateTime(archive.created_at)}</p>
                            </div>
                        </div>
                    </div>

                    {archive.uraian && (
                        <div className="mb-6 border-t pt-4">
                            <p className="text-muted-foreground text-xs">Uraian</p>
                            <p className="mt-1 text-sm">{archive.uraian}</p>
                        </div>
                    )}

                    {archive.keterangan && (
                        <div className="mb-6 border-t pt-4">
                            <p className="text-muted-foreground text-xs">Keterangan</p>
                            <p className="mt-1 text-sm">{archive.keterangan}</p>
                        </div>
                    )}

                    {archive.tags.length > 0 && (
                        <div className="mb-6 border-t pt-4">
                            <p className="text-muted-foreground mb-2 text-xs">Tag</p>
                            <div className="flex flex-wrap gap-2">
                                {archive.tags.map((tag) => (
                                    <span
                                        key={tag.id}
                                        className="bg-secondary text-secondary-foreground inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium"
                                    >
                                        {tag.nama_tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {archive.files.length > 0 && (
                        <div className="mb-6 border-t pt-4">
                            <p className="text-muted-foreground mb-2 text-xs">File Digital</p>
                            <table className="w-full text-left text-sm">
                                <thead className="bg-muted/50">
                                    <tr>
                                        <th className="px-4 py-2 font-medium">No</th>
                                        <th className="px-4 py-2 font-medium">Nama File</th>
                                        <th className="px-4 py-2 font-medium">Tipe</th>
                                        <th className="px-4 py-2 font-medium">Ukuran</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {archive.files.map((file, i) => (
                                        <tr key={file.id}>
                                            <td className="px-4 py-2">{i + 1}</td>
                                            <td className="px-4 py-2">{file.original_name}</td>
                                            <td className="text-muted-foreground px-4 py-2">{file.mime_type}</td>
                                            <td className="text-muted-foreground px-4 py-2">{(file.file_size / 1024).toFixed(1)} KB</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="mt-12 grid grid-cols-2 gap-8 text-center text-sm">
                        <div>
                            <p className="mb-12 font-medium">Petugas</p>
                            <p className="mt-16 border-t pt-2">{archive.creator?.name ?? '_______________'}</p>
                        </div>
                        <div>
                            <p className="mb-12 font-medium">Mengetahui</p>
                            <p className="mt-16 border-t pt-2">_______________</p>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

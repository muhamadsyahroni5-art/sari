import { Head, Link } from '@inertiajs/react';

interface Archive {
    nomor_arsip: string;
    judul_arsip: string;
    deskripsi_arsip?: string;
    klasifikasi?: { nama: string };
    security_level?: { nama: string };
    unit?: { nama_unit: string };
    status: string;
    tgl_arsip: string;
}

export default function PublicArchiveShow({ archive }: { archive: Archive }) {
    const appUrl = window.location.origin;

    return (
        <>
            <Head title={`Verifikasi Arsip - ${archive.nomor_arsip}`} />
            <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-6">
                <div className="w-full max-w-lg rounded-xl border bg-white p-8 shadow-sm">
                    <div className="mb-6 text-center">
                        <h1 className="text-lg font-bold text-gray-900">Sistem Arsip Digital Terintegrasi</h1>
                        <p className="text-sm text-gray-500">Kantor Kementerian Agama Kabupaten Lebak</p>
                    </div>

                    <div className="mb-6 rounded-lg bg-green-50 border border-green-200 p-4 text-center">
                        <div className="text-3xl mb-1">✓</div>
                        <p className="text-sm font-semibold text-green-700">Arsip Terverifikasi</p>
                    </div>

                    <div className="space-y-3 text-sm">
                        <div className="flex justify-between border-b pb-2">
                            <span className="text-gray-500">Nomor Arsip</span>
                            <span className="font-medium">{archive.nomor_arsip}</span>
                        </div>
                        <div className="flex justify-between border-b pb-2">
                            <span className="text-gray-500">Judul Arsip</span>
                            <span className="font-medium text-right max-w-[60%]">{archive.judul_arsip}</span>
                        </div>
                        {archive.deskripsi_arsip && (
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-gray-500">Deskripsi</span>
                                <span className="text-right max-w-[60%]">{archive.deskripsi_arsip}</span>
                            </div>
                        )}
                        {archive.klasifikasi && (
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-gray-500">Klasifikasi</span>
                                <span>{archive.klasifikasi.nama}</span>
                            </div>
                        )}
                        {archive.security_level && (
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-gray-500">Tingkat Keamanan</span>
                                <span>{archive.security_level.nama}</span>
                            </div>
                        )}
                        {archive.unit && (
                            <div className="flex justify-between border-b pb-2">
                                <span className="text-gray-500">Unit Pengolah</span>
                                <span>{archive.unit.nama_unit}</span>
                            </div>
                        )}
                        <div className="flex justify-between border-b pb-2">
                            <span className="text-gray-500">Status</span>
                            <span>{archive.status}</span>
                        </div>
                        <div className="flex justify-between pb-2">
                            <span className="text-gray-500">Tanggal Arsip</span>
                            <span>{archive.tgl_arsip}</span>
                        </div>
                    </div>

                    <div className="mt-6 text-center text-xs text-gray-400">
                        Data ini berasal dari sistem SARI — {appUrl}
                    </div>
                </div>
            </div>
        </>
    );
}

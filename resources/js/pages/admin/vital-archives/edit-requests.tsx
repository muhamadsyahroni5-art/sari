import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Icon } from '@iconify/react';
import { formatDateTime } from '@/lib/utils';
import { ArrowLeft, CheckCircle, Eye, XCircle } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip Vital', href: '/admin/vital-archives' },
    { title: 'Persetujuan', href: '/admin/vital-archives/edit-requests' },
];

const statusLabel: Record<string, string> = {
    pending: 'Menunggu',
    approved: 'Disetujui',
    rejected: 'Ditolak',
    cancelled: 'Dibatalkan',
};

const statusClass: Record<string, string> = {
    pending: 'bg-lightwarning text-warning',
    approved: 'bg-lightsuccess text-success',
    rejected: 'bg-lighterror text-error',
    cancelled: 'bg-lightsecondary text-secondary',
};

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
    metode_pelindungan: 'Metode Perlindungan',
    catatan: 'Catatan',
};

function formatValue(val: unknown): string {
    if (val === null || val === undefined || val === '') return '-';
    if (Array.isArray(val)) return val.join(', ');
    if (typeof val === 'object') return JSON.stringify(val);
    return String(val);
}

export default function EditRequests({ requests }: { requests: any }) {
    const [rejectId, setRejectId] = useState<number | null>(null);
    const [rejectNotes, setRejectNotes] = useState('');
    const [detailId, setDetailId] = useState<number | null>(null);

    function approve(id: number) {
        router.post(`/admin/vital-archives/edit-requests/${id}/approve`, {}, { preserveScroll: true });
    }

    function reject(id: number) {
        router.post(`/admin/vital-archives/edit-requests/${id}/reject`, { notes: rejectNotes }, { preserveScroll: true, onSuccess: () => { setRejectId(null); setRejectNotes(''); } });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Persetujuan Edit Arsip Vital" />
            <div className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                    <Link href="/admin/vital-archives" className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all">
                        <ArrowLeft className="size-4" /> Kembali
                    </Link>
                    <div>
                        <h1 className="card-title">Persetujuan Edit Arsip Vital</h1>
                        <p className="text-muted-foreground mt-0.5 text-xs">Tinjau dan setujui/tolak perubahan data arsip vital dari petugas pengolah</p>
                    </div>
                </div>

                <FlashMessages />

                <CardBox>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b text-left">
                                    <th className="px-4 py-3 font-medium">No</th>
                                    <th className="px-4 py-3 font-medium">Register</th>
                                    <th className="px-4 py-3 font-medium">Pengaju</th>
                                    <th className="px-4 py-3 font-medium">Tgl Diajukan</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Diproses Oleh</th>
                                    <th className="px-4 py-3 font-medium">Detail</th>
                                    <th className="px-4 py-3 font-medium">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {requests.data?.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                                            <Icon icon="solar:inbox-linear" className="mx-auto mb-2 size-8" />
                                            <p>Tidak ada permintaan edit</p>
                                        </td>
                                    </tr>
                                ) : requests.data?.map((r: any, i: number) => (
                                    <tr key={r.id} className="border-b last:border-0 hover:bg-muted/30">
                                        <td className="px-4 py-3">{requests.from + i}</td>
                                        <td className="px-4 py-3">
                                            <Link href={`/admin/vital-archives/${r.vital_archive_register_id}`} className="text-primary hover:underline font-medium">
                                                #{r.register?.nomor_register ?? r.vital_archive_register_id}
                                            </Link>
                                        </td>
                                        <td className="px-4 py-3">{r.requester?.name ?? '-'}</td>
                                        <td className="px-4 py-3">{formatDateTime(r.created_at)}</td>
                                        <td className="px-4 py-3">
                                            <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusClass[r.status] ?? ''}`}>
                                                {statusLabel[r.status] ?? r.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">{r.reviewer?.name ?? '-'}</td>
                                        <td className="px-4 py-3">
                                            <button onClick={() => setDetailId(r.id)}
                                                className="text-primary hover:bg-primary/10 inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-all">
                                                <Eye className="size-3.5" /> Lihat
                                            </button>
                                        </td>
                                        <td className="px-4 py-3">
                                            {r.status === 'pending' && (
                                                <div className="flex items-center gap-2">
                                                    <button onClick={() => approve(r.id)}
                                                        className="text-success hover:bg-success/10 inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-all">
                                                        <CheckCircle className="size-3.5" /> Setujui
                                                    </button>
                                                    <button onClick={() => setRejectId(rejectId === r.id ? null : r.id)}
                                                        className="text-error hover:bg-error/10 inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-all">
                                                        <XCircle className="size-3.5" /> Tolak
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardBox>

                {detailId && (() => {
                    const req = requests.data?.find((r: any) => r.id === detailId);
                    if (!req) return null;
                    const oldData = req.old_data ?? {};
                    const newData = req.new_data ?? {};
                    const changedFields = Object.keys(newData).filter((k) => JSON.stringify(oldData[k]) !== JSON.stringify(newData[k]));

                    return (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setDetailId(null)}>
                            <div className="bg-card mx-4 max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-xl p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h3 className="text-lg font-semibold">Detail Perubahan</h3>
                                        <p className="text-muted-foreground text-xs">
                                            Register: #{req.register?.nomor_register ?? req.vital_archive_register_id}
                                            &middot; Pengaju: {req.requester?.name ?? '-'}
                                        </p>
                                    </div>
                                    <button onClick={() => setDetailId(null)}
                                        className="text-muted-foreground hover:text-foreground hover:bg-muted inline-flex size-8 items-center justify-center rounded-lg transition-colors">
                                        <XCircle className="size-5" />
                                    </button>
                                </div>
                                {changedFields.length > 0 ? (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="border-b text-left">
                                                    <th className="px-4 py-2 font-medium">Field</th>
                                                    <th className="px-4 py-2 font-medium">Nilai Lama</th>
                                                    <th className="px-4 py-2 font-medium">Nilai Baru</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {changedFields.map((field) => (
                                                    <tr key={field} className="border-b last:border-0">
                                                        <td className="px-4 py-2 font-medium">{fieldLabels[field] ?? field}</td>
                                                        <td className="px-4 py-2 text-muted-foreground">{formatValue(oldData[field])}</td>
                                                        <td className="px-4 py-2 font-medium text-primary">{formatValue(newData[field])}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <p className="text-muted-foreground py-8 text-center text-sm">Tidak ada perubahan yang terdeteksi</p>
                                )}
                                {req.notes && (
                                    <div className="mt-4 rounded-md border border-error/30 bg-error/5 p-3 text-sm">
                                        <span className="font-medium text-error">Alasan Penolakan: </span>
                                        <span className="text-muted-foreground">{req.notes}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })()}

                {rejectId && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                        <div className="bg-card w-full max-w-md rounded-xl p-6 shadow-xl">
                            <h3 className="text-lg font-semibold">Tolak Permintaan Edit</h3>
                            <p className="text-muted-foreground mt-1 text-sm">Berikan alasan penolakan (opsional)</p>
                            <textarea value={rejectNotes} onChange={(e) => setRejectNotes(e.target.value)}
                                className="mt-4 min-h-[80px] w-full rounded-md border px-3 py-2 text-sm"
                                placeholder="Alasan penolakan..." />
                            <div className="mt-4 flex items-center justify-end gap-3">
                                <button onClick={() => { setRejectId(null); setRejectNotes(''); }}
                                    className="hover:bg-muted rounded-lg px-4 py-2 text-sm font-medium transition-colors">
                                    Batal
                                </button>
                                <button onClick={() => reject(rejectId)}
                                    className="bg-error text-error-foreground hover:bg-error/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all">
                                    <XCircle className="size-4" /> Tolak
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

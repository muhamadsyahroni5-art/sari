import ConfirmDialog from '@/components/confirm-dialog';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Calendar, Pencil, Plus, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Laporan', href: '/admin/reports' },
    { title: 'Jadwal Laporan', href: '/admin/reports/schedules' },
];

interface Schedule {
    id: number;
    report_type: string;
    format: string;
    frequency: string;
    is_active: boolean;
    next_run_at: string | null;
    last_run_at: string | null;
    created_at: string;
}

const frequencyLabels: Record<string, string> = {
    daily: 'Harian',
    weekly: 'Mingguan',
    monthly: 'Bulanan',
};

const typeLabels: Record<string, string> = {
    archives: 'Arsip',
    digitizations: 'Alih Media',
    borrowings: 'Peminjaman',
    disposals: 'Penyusutan',
    'incoming-letters': 'Surat Masuk',
    'outgoing-letters': 'Surat Keluar',
};

export default function ReportSchedules({ schedules }: { schedules: Schedule[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const [showForm, setShowForm] = useState(false);
    const [editTarget, setEditTarget] = useState<Schedule | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<{ id: number; label: string } | null>(null);

    const [form, setForm] = useState({
        report_type: 'archives',
        format: 'pdf',
        frequency: 'monthly',
    });

    function openCreate() {
        setForm({ report_type: 'archives', format: 'pdf', frequency: 'monthly' });
        setEditTarget(null);
        setShowForm(true);
    }

    function openEdit(s: Schedule) {
        setForm({
            report_type: s.report_type,
            format: s.format.toLowerCase(),
            frequency: s.frequency,
        });
        setEditTarget(s);
        setShowForm(true);
    }

    function closeForm() {
        setShowForm(false);
        setEditTarget(null);
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const payload = { ...form };
        if (editTarget) {
            router.put(`/admin/reports/schedules/${editTarget.id}`, payload, {
                preserveScroll: true,
                onSuccess: () => closeForm(),
            });
        } else {
            router.post('/admin/reports/schedules', payload, {
                preserveScroll: true,
                onSuccess: () => closeForm(),
            });
        }
    }

    function confirmDelete(id: number, label: string) {
        setDeleteTarget({ id, label });
    }

    function handleDelete() {
        if (!deleteTarget) return;
        router.delete(`/admin/reports/schedules/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
        });
    }

    function toggleActive(s: Schedule) {
        router.post(`/admin/reports/schedules/${s.id}/toggle`, {}, { preserveScroll: true });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Jadwal Laporan" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="card-title">Jadwal Laporan</h1>
                        <p className="text-muted-foreground mt-1 text-xs">Atur jadwal generate laporan otomatis secara harian, mingguan, atau bulanan</p>
                    </div>
                    <button onClick={openCreate} className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all">
                        <Plus className="size-4" />
                        Tambah Jadwal
                    </button>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                {showForm && (
                    <CardBox title={editTarget ? 'Edit Jadwal' : 'Tambah Jadwal'}>
                        <form onSubmit={handleSubmit} className="p-6">
                            <div className="grid gap-6 sm:grid-cols-3">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Jenis Laporan</label>
                                    <select value={form.report_type} onChange={(e) => setForm({ ...form, report_type: e.target.value })}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none">
                                        {Object.entries(typeLabels).map(([k, v]) => (
                                            <option key={k} value={k}>{v}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Format</label>
                                    <select value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value })}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none">
                                        <option value="pdf">PDF</option>
                                        <option value="excel">Excel</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Frekuensi</label>
                                    <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none">
                                        <option value="daily">Harian</option>
                                        <option value="weekly">Mingguan</option>
                                        <option value="monthly">Bulanan</option>
                                    </select>
                                </div>
                            </div>
                            <div className="mt-6 flex items-center gap-2">
                                <button type="submit" className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all">
                                    {editTarget ? 'Simpan Perubahan' : 'Simpan'}
                                </button>
                                <button type="button" onClick={closeForm} className="border-ld hover:bg-muted/20 inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-all">
                                    Batal
                                </button>
                            </div>
                        </form>
                    </CardBox>
                )}

                <CardBox>
                    {schedules.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-ld border-b">
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Laporan</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Format</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Frekuensi</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Aktif</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Jadwal Berikutnya</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Terakhir</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-ld divide-y">
                                    {schedules.map((s) => (
                                        <tr key={s.id} className="hover:bg-muted/20 transition-colors">
                                            <td className="px-6 py-3.5 font-medium">{typeLabels[s.report_type] ?? s.report_type}</td>
                                            <td className="px-6 py-3.5">
                                                <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                    s.format === 'PDF' ? 'bg-lighterror text-error-emphasis' : 'bg-lightsuccess text-success-emphasis'
                                                }`}>
                                                    {s.format}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3.5 capitalize">{frequencyLabels[s.frequency] ?? s.frequency}</td>
                                            <td className="px-6 py-3.5">
                                                <button onClick={() => toggleActive(s)} className="cursor-pointer">
                                                    {s.is_active ? <ToggleRight className="size-5 text-success" /> : <ToggleLeft className="size-5 text-muted-foreground" />}
                                                </button>
                                            </td>
                                            <td className="text-muted-foreground px-6 py-3.5">{s.next_run_at ?? '-'}</td>
                                            <td className="text-muted-foreground px-6 py-3.5">{s.last_run_at ?? '-'}</td>
                                            <td className="px-6 py-3.5 text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    <button onClick={() => openEdit(s)} className="hover:bg-lightprimary text-primary inline-flex size-8 items-center justify-center rounded-md transition-all" title="Edit">
                                                        <Pencil className="size-4" />
                                                    </button>
                                                    <button onClick={() => confirmDelete(s.id, `${typeLabels[s.report_type]} - ${frequencyLabels[s.frequency]}`)} className="hover:bg-lighterror text-error inline-flex size-8 items-center justify-center rounded-md transition-all" title="Hapus">
                                                        <Trash2 className="size-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-2 py-12 text-center">
                            <Calendar className="text-muted-foreground size-10 opacity-50" />
                            <p className="text-muted-foreground text-sm">Belum ada jadwal laporan.</p>
                            <button onClick={openCreate} className="text-primary mt-1 text-sm font-medium hover:underline">Tambah Jadwal</button>
                        </div>
                    )}
                </CardBox>
            </div>

            <ConfirmDialog
                open={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleDelete}
                title="Hapus Jadwal"
                message={`Yakin ingin menghapus jadwal "${deleteTarget?.label}"?`}
                confirmLabel="Hapus"
                variant="destructive"
            />
        </AppLayout>
    );
}

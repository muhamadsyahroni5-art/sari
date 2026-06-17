import ConfirmDialog from '@/components/confirm-dialog';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { FileText, Pencil, Plus, Trash2 } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Laporan', href: '/admin/reports' },
    { title: 'Template', href: '/admin/reports/templates' },
];

interface Template {
    id: number;
    name: string;
    report_type: string;
    parameters: Record<string, string> | null;
    created_at: string;
}

const typeLabels: Record<string, string> = {
    archives: 'Arsip',
    digitizations: 'Alih Media',
    borrowings: 'Peminjaman',
    disposals: 'Penyusutan',
    'incoming-letters': 'Surat Masuk',
    'outgoing-letters': 'Surat Keluar',
};

export default function ReportTemplates({ templates }: { templates: Template[] }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const [showForm, setShowForm] = useState(false);
    const [editTarget, setEditTarget] = useState<Template | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<{ id: number; label: string } | null>(null);

    const [form, setForm] = useState({
        name: '',
        report_type: 'archives',
    });

    function openCreate() {
        setForm({ name: '', report_type: 'archives' });
        setEditTarget(null);
        setShowForm(true);
    }

    function openEdit(t: Template) {
        setForm({ name: t.name, report_type: t.report_type });
        setEditTarget(t);
        setShowForm(true);
    }

    function closeForm() {
        setShowForm(false);
        setEditTarget(null);
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!form.name.trim()) return;
        const payload = { name: form.name, report_type: form.report_type };
        if (editTarget) {
            router.put(`/admin/reports/templates/${editTarget.id}`, payload, {
                preserveScroll: true,
                onSuccess: () => closeForm(),
            });
        } else {
            router.post('/admin/reports/templates', payload, {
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
        router.delete(`/admin/reports/templates/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
        });
    }

    function applyTemplate(t: Template) {
        const params = new URLSearchParams();
        if (t.parameters) {
            Object.entries(t.parameters).forEach(([k, v]) => params.set(k, v));
        }
        params.set('type', t.report_type);
        window.location.href = `/admin/reports/generate?${params}`;
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Template Laporan" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="card-title">Template Laporan</h1>
                        <p className="text-muted-foreground mt-1 text-xs">Simpan kombinasi filter laporan favorit untuk akses cepat</p>
                    </div>
                    <button onClick={openCreate} className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all">
                        <Plus className="size-4" />
                        Template Baru
                    </button>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                {showForm && (
                    <CardBox title={editTarget ? 'Edit Template' : 'Tambah Template'}>
                        <form onSubmit={handleSubmit} className="p-6">
                            <div className="grid gap-6 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Nama Template</label>
                                    <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        placeholder="Contoh: Laporan Bulanan Arsip"
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        required />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Jenis Laporan</label>
                                    <select value={form.report_type} onChange={(e) => setForm({ ...form, report_type: e.target.value })}
                                        className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none">
                                        {Object.entries(typeLabels).map(([k, v]) => (
                                            <option key={k} value={k}>{v}</option>
                                        ))}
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
                    {templates.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-ld border-b">
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Nama</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Jenis Laporan</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Dibuat</th>
                                        <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-ld divide-y">
                                    {templates.map((t) => (
                                        <tr key={t.id} className="hover:bg-muted/20 transition-colors">
                                            <td className="px-6 py-3.5 font-medium">{t.name}</td>
                                            <td className="px-6 py-3.5">{typeLabels[t.report_type] ?? t.report_type}</td>
                                            <td className="text-muted-foreground px-6 py-3.5">{t.created_at}</td>
                                            <td className="px-6 py-3.5 text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    <button onClick={() => applyTemplate(t)} className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all" title="Gunakan template">
                                                        Gunakan
                                                    </button>
                                                    <button onClick={() => openEdit(t)} className="hover:bg-lightprimary text-primary inline-flex size-8 items-center justify-center rounded-md transition-all" title="Edit">
                                                        <Pencil className="size-4" />
                                                    </button>
                                                    <button onClick={() => confirmDelete(t.id, t.name)} className="hover:bg-lighterror text-error inline-flex size-8 items-center justify-center rounded-md transition-all" title="Hapus">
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
                            <FileText className="text-muted-foreground size-10 opacity-50" />
                            <p className="text-muted-foreground text-sm">Belum ada template.</p>
                            <button onClick={openCreate} className="text-primary mt-1 text-sm font-medium hover:underline">Buat Template</button>
                        </div>
                    )}
                </CardBox>
            </div>

            <ConfirmDialog
                open={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleDelete}
                title="Hapus Template"
                message={`Yakin ingin menghapus template "${deleteTarget?.label}"?`}
                confirmLabel="Hapus"
                variant="destructive"
            />
        </AppLayout>
    );
}

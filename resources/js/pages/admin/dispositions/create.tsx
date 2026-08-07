import { Button } from '@/components/ui/button';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Icon } from '@iconify/react';
import { useRef } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/dispositions' },
    { title: 'Disposisi', href: '/admin/dispositions' },
    { title: 'Tambah', href: '/admin/dispositions/create' },
];

const jenisInstruksiOptions = [
    { value: 'disposisi', label: 'Disposisi' },
    { value: 'koordinasi', label: 'Koordinasi' },
    { value: 'saran', label: 'Saran' },
    { value: 'informasi', label: 'Informasi' },
];

interface IncomingLetterOption { id: number; nomor_agenda: string; nomor_surat: string; perihal: string; status: string }
interface UnitOption { kode_unit: string; nama_unit: string }

export default function DispositionsCreate({ incomingLetters, units }: { incomingLetters: IncomingLetterOption[]; units: UnitOption[] }) {
    const flash = usePage().props.flash as Record<string, string> | undefined;
    const lampiranRef = useRef<HTMLInputElement>(null);
    const [formData, setFormData] = useState({
        incoming_letter_id: '',
        kode_unit_tujuan: [] as string[],
        catatan_instruksi: '',
        jenis_instruksi: 'disposisi',
        tujuan_lainnya: '',
        deadline_tindak_lanjut: '',
        lampiran: null as File | null,
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    function updateField(key: string, value: string | string[]) {
        setFormData((prev) => ({ ...prev, [key]: value }));
        setErrors((prev) => ({ ...prev, [key]: '' }));
    }

    function toggleUnit(kode: string) {
        setFormData((prev) => {
            const exists = prev.kode_unit_tujuan.includes(kode);
            return {
                ...prev,
                kode_unit_tujuan: exists ? prev.kode_unit_tujuan.filter((u) => u !== kode) : [...prev.kode_unit_tujuan, kode],
            };
        });
        setErrors((prev) => ({ ...prev, kode_unit_tujuan: '' }));
    }

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setProcessing(true);
        setErrors({});

        try {
            const xsrf = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
            const headers: Record<string, string> = { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' };
            if (xsrf) headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrf[1]);

            const body = new FormData();
            if (formData.incoming_letter_id) body.append('incoming_letter_id', formData.incoming_letter_id);
            formData.kode_unit_tujuan.forEach((k) => body.append('kode_unit_tujuan[]', k));
            body.append('catatan_instruksi', formData.catatan_instruksi);
            body.append('jenis_instruksi', formData.jenis_instruksi);
            if (formData.tujuan_lainnya) body.append('tujuan_lainnya', formData.tujuan_lainnya);
            if (formData.deadline_tindak_lanjut) body.append('deadline_tindak_lanjut', formData.deadline_tindak_lanjut);
            if (formData.lampiran) body.append('lampiran', formData.lampiran);

            // Don't set Content-Type for FormData — let browser set it with boundary
            const res = await fetch('/admin/dispositions', {
                method: 'POST', headers, body, credentials: 'same-origin',
            });

            if (res.redirected) { window.location.href = res.url; return; }

            if (!res.ok) {
                const json = await res.json();
                if (json.errors) {
                    const mapped: Record<string, string> = {};
                    for (const [k, msgs] of Object.entries(json.errors)) mapped[k] = (msgs as string[])[0];
                    setErrors(mapped);
                } else if (json.message) setErrors({ _form: json.message });
                return;
            }

            const json = await res.json();
            if (json.redirect) window.location.href = json.redirect;
        } catch (err) {
            setErrors({ _form: err instanceof Error ? err.message : 'Terjadi kesalahan' });
        } finally {
            setProcessing(false);
        }
    }

    function inputClass(error?: string) {
        return `rounded-lg border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none flex h-10 w-full border px-3 py-2 text-sm ${error ? 'border-red-500' : ''}`;
    }

    function errMsg(key: string) {
        if (!errors[key]) return null;
        return <p className="mt-1 text-xs text-red-500">{errors[key]}</p>;
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah Disposisi" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Button variant="ghost" size="icon" className="size-10 rounded-full" asChild>
                                <Link href="/admin/dispositions">
                                    <Icon icon="solar:arrow-left-linear" className="size-5" />
                                </Link>
                            </Button>
                            <span className="from-primary/20 to-primary/5 text-primary flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                                <Icon icon="solar:notes-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Tambah Disposisi</h1>
                                <p className="text-muted-foreground mt-0.5 text-xs">Nomor disposisi akan digenerate otomatis</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                {errMsg('_form')}

                <form onSubmit={submit} className="space-y-6" encType="multipart/form-data">
                    <CardBox title="Informasi Disposisi" subtitle="Pilih surat masuk, unit tujuan, dan instruksi disposisi">
                        <div className="p-6 space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label htmlFor="incoming_letter_id" className="text-sm font-medium">Surat Masuk</label>
                                    <select
                                        id="incoming_letter_id" value={formData.incoming_letter_id}
                                        onChange={(e) => updateField('incoming_letter_id', e.target.value)}
                                        className={inputClass(errors.incoming_letter_id)}
                                    >
                                        <option value="">Pilih surat masuk</option>
                                        {incomingLetters.map((il) => (
                                            <option key={il.id} value={il.id}>
                                                {il.nomor_surat} — {il.perihal}
                                            </option>
                                        ))}
                                    </select>
                                    {errMsg('incoming_letter_id')}
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="jenis_instruksi" className="text-sm font-medium">Jenis Instruksi</label>
                                    <select
                                        id="jenis_instruksi" value={formData.jenis_instruksi}
                                        onChange={(e) => updateField('jenis_instruksi', e.target.value)}
                                        className={inputClass(errors.jenis_instruksi)}
                                    >
                                        {jenisInstruksiOptions.map((opt) => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                    {errMsg('jenis_instruksi')}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Tujuan Disposisi <span className="text-error">*</span></label>
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                                    {units.map((u) => {
                                        const selected = formData.kode_unit_tujuan.includes(u.kode_unit);
                                        return (
                                            <label
                                                key={u.kode_unit}
                                                className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                                                    selected ? 'border-primary bg-primary/5 text-primary' : 'border-input hover:border-primary/50'
                                                }`}
                                            >
                                                <input
                                                    type="checkbox" checked={selected}
                                                    onChange={() => toggleUnit(u.kode_unit)}
                                                    className="size-4 accent-primary"
                                                />
                                                {u.nama_unit}
                                            </label>
                                        );
                                    })}
                                </div>
                                {errMsg('kode_unit_tujuan')}
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="tujuan_lainnya" className="text-sm font-medium">Tujuan Lainnya <span className="text-muted-foreground text-xs font-normal">(lintas unit/eksternal)</span></label>
                                <input
                                    id="tujuan_lainnya" value={formData.tujuan_lainnya}
                                    onChange={(e) => updateField('tujuan_lainnya', e.target.value)}
                                    className={inputClass(errors.tujuan_lainnya)}
                                    placeholder="Isi jika ada tujuan tambahan di luar unit yang dipilih"
                                />
                                {errMsg('tujuan_lainnya')}
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label htmlFor="deadline_tindak_lanjut" className="text-sm font-medium">Deadline Tindak Lanjut</label>
                                    <input
                                        id="deadline_tindak_lanjut" type="date" value={formData.deadline_tindak_lanjut}
                                        onChange={(e) => updateField('deadline_tindak_lanjut', e.target.value)}
                                        className={inputClass(errors.deadline_tindak_lanjut)}
                                    />
                                    {errMsg('deadline_tindak_lanjut')}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Lampiran Disposisi <span className="text-muted-foreground text-xs font-normal">(opsional, maks 10MB)</span></label>
                                    <input
                                        ref={lampiranRef}
                                        id="lampiran" type="file"
                                        accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0] ?? null;
                                            setFormData((prev) => ({ ...prev, lampiran: file }));
                                            setErrors((prev) => ({ ...prev, lampiran: '' }));
                                        }}
                                        className="hidden"
                                    />
                                    <div
                                        onClick={() => lampiranRef.current?.click()}
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            const file = e.dataTransfer.files[0];
                                            if (file) {
                                                setFormData((prev) => ({ ...prev, lampiran: file }));
                                                setErrors((prev) => ({ ...prev, lampiran: '' }));
                                            }
                                        }}
                                        className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors hover:bg-muted/30 ${
                                            formData.lampiran ? 'border-primary bg-primary/5' : errors.lampiran ? 'border-error bg-error/5' : 'border-muted-foreground/20'
                                        }`}
                                    >
                                        {formData.lampiran ? (
                                            <div className="flex items-center justify-center gap-3">
                                                <span className="from-primary/20 to-primary/5 flex size-10 items-center justify-center rounded-lg bg-gradient-to-br">
                                                    <Icon icon="solar:file-text-linear" className="text-primary size-5" />
                                                </span>
                                                <div className="text-left">
                                                    <p className="text-sm font-medium">{formData.lampiran.name}</p>
                                                    <p className="text-muted-foreground text-xs">{(formData.lampiran.size / 1024).toFixed(1)} KB</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setFormData((prev) => ({ ...prev, lampiran: null }));
                                                        if (lampiranRef.current) lampiranRef.current.value = '';
                                                    }}
                                                    className="text-muted-foreground hover:text-error ml-auto rounded-full p-1 transition-colors"
                                                >
                                                    <Icon icon="solar:trash-bin-trash-linear" className="size-4" />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center gap-2 py-2">
                                                <Icon icon="solar:upload-linear" className="text-muted-foreground size-8" />
                                                <div>
                                                    <p className="text-sm font-medium">Klik atau tarik file ke sini</p>
                                                    <p className="text-muted-foreground text-xs">PDF, DOC, XLS, JPG, PNG — maks 10MB</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    {errMsg('lampiran')}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="catatan_instruksi" className="text-sm font-medium">Catatan Instruksi <span className="text-error">*</span></label>
                                <textarea
                                    id="catatan_instruksi" value={formData.catatan_instruksi}
                                    onChange={(e) => updateField('catatan_instruksi', e.target.value)}
                                    rows={4} className={`${inputClass(errors.catatan_instruksi)} h-auto min-h-[100px]`}
                                    placeholder="Tulis catatan instruksi disposisi"
                                />
                                {errMsg('catatan_instruksi')}
                            </div>
                        </div>
                    </CardBox>

                    <div className="flex items-center gap-3">
                        <Button type="submit" disabled={processing}>
                            <Icon icon="solar:diskette-linear" className="size-4" />
                            {processing ? 'Menyimpan...' : 'Simpan'}
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href="/admin/dispositions">
                                <Icon icon="solar:arrow-left-linear" className="size-4" />
                                Batal
                            </Link>
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}

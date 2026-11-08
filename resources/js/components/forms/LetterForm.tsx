import CardBox from '@/components/shared/CardBox';
import { Button } from '@/components/ui/button';
import SearchableSelect from '@/components/ui/searchable-select';
import { Icon } from '@iconify/react';
import { Link } from '@inertiajs/react';
import { FileText, Upload, X } from 'lucide-react';
import { memo, useRef, useState } from 'react';

const FieldLabel = memo(function FieldLabel({ icon, children }: { icon: string; children: React.ReactNode }) {
    return (
        <label className="flex items-center gap-2 text-sm font-medium">
            <Icon icon={icon} className="text-primary size-4 shrink-0" />
            {children}
        </label>
    );
});

export interface KlasifikasiOption {
    kode_klasifikasi: string;
    nama_klasifikasi: string;
}

export interface LetterFormData {
    nomor_agenda: string;
    kode_klasifikasi: string;
    nomor_surat: string;
    tanggal_surat: string;
    pengirim: string;
    indeks: string;
    isi_ringkas: string;
    keterangan: string;
    penerima: string;
    tujuan: string;
    isi_surat: string;
}

export interface LetterExistingFile {
    id: number;
    nama_file: string;
    file_path: string;
    original_name: string;
    file_size: number;
}

interface LetterFormProps {
    type: 'masuk' | 'keluar';
    classifications: KlasifikasiOption[];
    initialData: LetterFormData;
    submitUrl: string;
    method?: 'POST' | 'PUT';
    backUrl: string;
    submitLabel: string;
    formTitle: string;
    formSubtitle: string;
    existingFiles?: LetterExistingFile[];
    downloadBaseUrl?: string;
    nomorAgendaEditable?: boolean;
    allowArchiveOnCreate?: boolean;
}

export default function LetterForm({
    type,
    classifications,
    initialData,
    submitUrl,
    method = 'POST',
    backUrl,
    submitLabel,
    formTitle,
    formSubtitle,
    existingFiles = [],
    downloadBaseUrl,
    nomorAgendaEditable = false,
    allowArchiveOnCreate = false,
}: LetterFormProps) {
    const isMasuk = type === 'masuk';
    const [formData, setFormData] = useState<LetterFormData>(initialData);
    const [files, setFiles] = useState<File[]>([]);
    const [langsungArsip, setLangsungArsip] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    function updateField(key: keyof LetterFormData, value: string) {
        setFormData((prev) => ({ ...prev, [key]: value }));
        setErrors((prev) => ({ ...prev, [key]: '' }));
    }

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const input = e.currentTarget;
        if (input.files) {
            setFiles((prev) => [...prev, ...Array.from(input.files!)]);
            window.setTimeout(() => {
                input.value = '';
            }, 0);
        }
    }

    function removeFile(index: number) {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    }

    function formatFileSize(bytes: number): string {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / 1048576).toFixed(1) + ' MB';
    }

    function generatedFileName(file: File, index: number): string {
        const parts = (formData.nomor_agenda || '').split('/');
        if (parts.length < 3) return file.name;
        const kode = isMasuk ? 'M' : 'B';
        const ext = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')) : '';
        const suffix = index > 0 ? `-${index}` : '';
        return `${parts[1]}-${kode}-${parts[2]}${suffix}${ext}`;
    }

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setProcessing(true);
        setErrors({});

        const fd = new FormData();
        if (method === 'PUT') fd.append('_method', 'PUT');

        const keys: (keyof LetterFormData)[] = isMasuk
            ? ['kode_klasifikasi', 'nomor_surat', 'tanggal_surat', 'pengirim', 'indeks', 'isi_ringkas', 'keterangan', 'penerima']
            : ['kode_klasifikasi', 'nomor_surat', 'tanggal_surat', 'tujuan', 'keterangan', 'isi_surat'];

        if (method === 'PUT') {
            fd.append('nomor_agenda', String(formData.nomor_agenda));
        }
        for (const key of keys) {
            fd.append(key, String(formData[key]));
        }
        for (const file of files) {
            fd.append('files[]', file);
        }
        if (allowArchiveOnCreate && langsungArsip) {
            fd.append('langsung_arsip', '1');
        }

        try {
            const xsrf = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
            const headers: Record<string, string> = {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            };
            if (xsrf) headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrf[1]);

            const res = await fetch(submitUrl, {
                method: 'POST',
                headers,
                body: fd,
                credentials: 'same-origin',
            });

            if (res.redirected) {
                window.location.href = res.url;
                return;
            }

            if (!res.ok) {
                const json = await res.json();
                if (json.errors) {
                    const mapped: Record<string, string> = {};
                    for (const [k, msgs] of Object.entries(json.errors)) {
                        mapped[k] = (msgs as string[])[0];
                    }
                    setErrors(mapped);
                } else if (json.message) {
                    setErrors({ _form: json.message });
                }
                return;
            }

            const json = await res.json();
            if (json.redirect) {
                window.location.href = json.redirect;
            }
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
        <form onSubmit={submit} className="space-y-6">
            <CardBox title={formTitle} subtitle={formSubtitle}>
                <div className="p-6">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <FieldLabel icon="solar:hashtag-linear">Nomor Agenda</FieldLabel>
                            <input
                                id="nomor_agenda"
                                type="text"
                                className={`${inputClass(errors.nomor_agenda)} bg-muted/30 ${nomorAgendaEditable ? '' : 'cursor-not-allowed'}`}
                                value={formData.nomor_agenda}
                                onChange={(e) => updateField('nomor_agenda', e.target.value)}
                                readOnly={!nomorAgendaEditable}
                                disabled={!nomorAgendaEditable}
                            />
                            {errMsg('nomor_agenda')}
                        </div>
                        <div className="space-y-2">
                            <FieldLabel icon="solar:bookmark-linear">Kode Klasifikasi</FieldLabel>
                            <SearchableSelect
                                options={classifications.map((c) => ({
                                    value: c.kode_klasifikasi,
                                    label: `${c.kode_klasifikasi} - ${c.nama_klasifikasi}`,
                                }))}
                                value={formData.kode_klasifikasi}
                                onChange={(value) => updateField('kode_klasifikasi', value)}
                                placeholder="Cari kode / nama klasifikasi"
                                inputClassName={inputClass(errors.kode_klasifikasi)}
                                error={errors.kode_klasifikasi}
                            />
                        </div>
                        {isMasuk ? (
                            <>
                                <div className="space-y-2">
                                    <FieldLabel icon="solar:map-point-linear">Asal Surat</FieldLabel>
                                    <input
                                        id="pengirim"
                                        type="text"
                                        value={formData.pengirim}
                                        onChange={(e) => updateField('pengirim', e.target.value)}
                                        className={inputClass(errors.pengirim)}
                                        placeholder="Asal surat / instansi pengirim"
                                    />
                                    {errMsg('pengirim')}
                                </div>
                                <div className="space-y-2">
                                    <FieldLabel icon="solar:folder-linear">Indeks Berkas</FieldLabel>
                                    <input
                                        id="indeks"
                                        type="text"
                                        value={formData.indeks}
                                        onChange={(e) => updateField('indeks', e.target.value)}
                                        className={inputClass(errors.indeks)}
                                        placeholder="Indeks berkas"
                                    />
                                    {errMsg('indeks')}
                                </div>
                            </>
                        ) : (
                            <div className="space-y-2">
                                <FieldLabel icon="solar:map-point-linear">Tujuan Surat</FieldLabel>
                                <input
                                    id="tujuan"
                                    type="text"
                                    value={formData.tujuan}
                                    onChange={(e) => updateField('tujuan', e.target.value)}
                                    className={inputClass(errors.tujuan)}
                                    placeholder="Tujuan surat / instansi tujuan"
                                />
                                {errMsg('tujuan')}
                            </div>
                        )}
                        <div className="space-y-2">
                            <FieldLabel icon="solar:hashtag-linear">Nomor Surat</FieldLabel>
                            <input
                                id="nomor_surat"
                                type="text"
                                value={formData.nomor_surat}
                                onChange={(e) => updateField('nomor_surat', e.target.value)}
                                className={inputClass(errors.nomor_surat)}
                                placeholder="Masukkan nomor surat"
                            />
                            {errMsg('nomor_surat')}
                        </div>
                        <div className="space-y-2">
                            <FieldLabel icon="solar:calendar-linear">Tanggal Surat</FieldLabel>
                            <div className="relative">
                                <input
                                    id="tanggal_surat"
                                    type="date"
                                    lang="id-ID"
                                    value={formData.tanggal_surat}
                                    onChange={(e) => updateField('tanggal_surat', e.target.value)}
                                    className={`${inputClass(errors.tanggal_surat)} pr-9`}
                                />
                                <Icon
                                    icon="solar:calendar-linear"
                                    className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
                                />
                            </div>
                            {errMsg('tanggal_surat')}
                        </div>
                        {isMasuk ? (
                            <>
                                <div className="space-y-2 md:col-span-2">
                                    <FieldLabel icon="solar:document-text-linear">Isi Ringkas</FieldLabel>
                                    <textarea
                                        id="isi_ringkas"
                                        value={formData.isi_ringkas}
                                        onChange={(e) => updateField('isi_ringkas', e.target.value)}
                                        rows={3}
                                        className={`${inputClass(errors.isi_ringkas)} h-auto min-h-[80px]`}
                                        placeholder="Masukkan isi ringkas surat"
                                    />
                                    {errMsg('isi_ringkas')}
                                </div>
                                <div className="space-y-2">
                                    <FieldLabel icon="solar:clipboard-list-linear">Keterangan</FieldLabel>
                                    <input
                                        id="keterangan"
                                        type="text"
                                        value={formData.keterangan}
                                        onChange={(e) => updateField('keterangan', e.target.value)}
                                        className={inputClass(errors.keterangan)}
                                        placeholder="Keterangan (opsional)"
                                    />
                                    {errMsg('keterangan')}
                                </div>
                                <div className="space-y-2">
                                    <FieldLabel icon="solar:user-linear">Penerima</FieldLabel>
                                    <input
                                        id="penerima"
                                        type="text"
                                        value={formData.penerima}
                                        onChange={(e) => updateField('penerima', e.target.value)}
                                        className={inputClass(errors.penerima)}
                                        placeholder="Penerima surat"
                                    />
                                    {errMsg('penerima')}
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="space-y-2">
                                    <FieldLabel icon="solar:clipboard-list-linear">Keterangan</FieldLabel>
                                    <input
                                        id="keterangan"
                                        type="text"
                                        value={formData.keterangan}
                                        onChange={(e) => updateField('keterangan', e.target.value)}
                                        className={inputClass(errors.keterangan)}
                                        placeholder="Keterangan (opsional)"
                                    />
                                    {errMsg('keterangan')}
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <FieldLabel icon="solar:document-text-linear">Isi Ringkas</FieldLabel>
                                    <textarea
                                        id="isi_surat"
                                        value={formData.isi_surat}
                                        onChange={(e) => updateField('isi_surat', e.target.value)}
                                        rows={3}
                                        className={`${inputClass(errors.isi_surat)} h-auto min-h-[80px]`}
                                        placeholder="Masukkan isi ringkas surat"
                                    />
                                    {errMsg('isi_surat')}
                                </div>
                            </>
                        )}
                        <div className="space-y-2 md:col-span-2">
                            <FieldLabel icon="solar:file-linear">File Lampiran</FieldLabel>
                            {existingFiles.length > 0 && (
                                <div className="mb-3 space-y-2">
                                    <p className="text-muted-foreground text-xs font-medium">File yang sudah ada:</p>
                                    {existingFiles.map((f) => (
                                        <div key={f.id} className="bg-muted/50 flex items-center gap-3 rounded-lg px-4 py-2.5">
                                            <FileText className="text-muted-foreground size-4 shrink-0" />
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium">{f.nama_file}</p>
                                                <p className="text-muted-foreground text-xs">{f.file_size ? formatFileSize(f.file_size) : ''}</p>
                                            </div>
                                            {downloadBaseUrl && (
                                                <a
                                                    href={`${downloadBaseUrl}/${f.id}/download`}
                                                    className="text-primary hover:text-primary/80 shrink-0 transition-colors"
                                                >
                                                    <Icon icon="solar:download-linear" className="size-4" />
                                                </a>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                            {files.length > 0 && (
                                <div className="mb-3 space-y-2">
                                    {files.map((file, i) => (
                                        <div key={i} className="bg-muted flex items-center gap-3 rounded-lg px-4 py-2.5">
                                            <FileText className="text-muted-foreground size-4 shrink-0" />
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium">{generatedFileName(file, i)}</p>
                                                <p className="text-muted-foreground text-xs">{formatFileSize(file.size)}</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeFile(i)}
                                                className="text-muted-foreground hover:text-error shrink-0 transition-colors"
                                            >
                                                <X className="size-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <div className="flex items-center gap-3">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    multiple
                                    onChange={handleFileChange}
                                    className="text-muted-foreground file:bg-lightprimary file:text-primary hover:file:bg-primary hover:file:text-primary-foreground block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:px-3 file:py-1.5 file:text-sm file:font-medium"
                                />
                                <Upload className="text-muted-foreground size-4 shrink-0" />
                            </div>
                            <small className="text-muted-foreground block">*Format: JPG, PNG, DOC, DOCX, PDF. Maksimal 20 MB per file.</small>
                            {errMsg('files') || errMsg('files.0')}
                        </div>
                    </div>
                </div>
            </CardBox>

            {errors._form && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{errors._form}</div>}

            {allowArchiveOnCreate && (
                <label className="flex items-start gap-3 rounded-lg border border-input bg-muted/30 px-4 py-3 text-sm">
                    <input
                        type="checkbox"
                        checked={langsungArsip}
                        onChange={(e) => setLangsungArsip(e.currentTarget.checked)}
                        className="mt-0.5 size-4"
                    />
                    <span>
                        <span className="font-medium">Langsung jadikan arsip</span>
                        <span className="text-muted-foreground block text-xs">
                            Surat otomatis dibuatkan arsip setelah disimpan.
                        </span>
                    </span>
                </label>
            )}

            <div className="flex items-center gap-3">
                <Button type="submit" disabled={processing}>
                    <Icon icon="solar:diskette-linear" className="size-4" />
                    {processing ? 'Menyimpan...' : submitLabel}
                </Button>
                <Button variant="outline" asChild>
                    <Link href={backUrl}>
                        <Icon icon="solar:arrow-left-linear" className="size-4" />
                        Batal
                    </Link>
                </Button>
            </div>
        </form>
    );
}

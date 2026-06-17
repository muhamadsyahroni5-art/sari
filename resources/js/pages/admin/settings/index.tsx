import { useCallback, useRef, useState } from 'react';
import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import {
    Activity,
    ArrowDownToLine,
    CheckCircle2,
    Database,
    Download,
    Globe,
    HardDrive,
    ImageUp,
    RefreshCw,
    Save,
    Server,
    Shield,
    Trash2,
    Upload,
    Wrench,
} from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Administrasi', href: '/admin/settings' },
    { title: 'Pengaturan', href: '/admin/settings' },
];

interface Setting {
    id: number;
    key: string;
    value: string;
    group: string;
    deskripsi: string | null;
}

interface BackupFile {
    name: string;
    size: number;
    last_modified: number;
}

interface SystemInfo {
    php_version: string;
    laravel_version: string;
    database: string;
    environment: string;
    debug_mode: boolean;
}

const TABS = [
    { id: 'general', label: 'Umum', icon: Globe },
    { id: 'security', label: 'Keamanan', icon: Shield },
    { id: 'storage', label: 'Penyimpanan', icon: HardDrive },
    { id: 'backup', label: 'Backup', icon: Database },
    { id: 'system', label: 'Sistem', icon: Server },
];

const diskOptions = ['local', 'public', 's3'];

function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function BrandingUploader({
    settingKey,
    label,
    description,
    acceptedFormats,
    currentValue,
    saving,
    onUpload,
    variant,
}: {
    settingKey: string;
    label: string;
    description: string;
    acceptedFormats: string;
    currentValue: string;
    saving: string | null;
    onUpload: (key: string, file: File | null) => void;
    variant: 'logo' | 'favicon';
}) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [isUploaded, setIsUploaded] = useState(false);

    const hasImage = !!(preview || currentValue);

    const handleFileSelect = (file: File | null) => {
        if (!file) return;
        setSelectedFile(file);
        setIsUploaded(false);
        const reader = new FileReader();
        reader.onloadend = () => setPreview(reader.result as string);
        reader.readAsDataURL(file);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        handleFileSelect(e.target.files?.[0] ?? null);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        handleFileSelect(e.dataTransfer.files?.[0] ?? null);
    };

    const handleSave = () => {
        if (!selectedFile) return;
        onUpload(settingKey, selectedFile);
        setSelectedFile(null);
        setPreview(null);
        setIsUploaded(true);
    };

    const handleRemove = () => {
        setSelectedFile(null);
        setPreview(null);
        setIsUploaded(false);
        onUpload(settingKey, null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const currentSrc = preview || currentValue;

    return (
        <div className="border-ld flex flex-col overflow-hidden rounded-xl border">
            <div className="bg-muted/20 flex items-center justify-between border-b px-5 py-3">
                <div>
                    <h4 className="text-sm font-semibold">{label}</h4>
                    <p className="text-muted-foreground text-xs">{description}</p>
                </div>
                {isUploaded && (
                    <span className="flex items-center gap-1 text-xs font-medium text-emerald-600">
                        <CheckCircle2 className="size-3.5" /> Tersimpan
                    </span>
                )}
            </div>

            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                <div
                    onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => !selectedFile && fileInputRef.current?.click()}
                    className={`border-input relative flex cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 bg-muted/20 transition-all ${
                        isDragOver ? 'border-primary bg-primary/5' : 'border-dashed hover:border-primary/50'
                    } ${variant === 'logo' ? 'h-28 w-full max-w-72 sm:h-32' : 'h-24 w-24'}`}
                >
                    {currentSrc ? (
                        <img
                            src={currentSrc}
                            alt={label}
                            className={variant === 'logo' ? 'max-h-24 max-w-64 object-contain p-3' : 'max-h-16 max-w-16 object-contain p-2'}
                        />
                    ) : (
                        <div className="text-muted-foreground flex flex-col items-center gap-1.5 px-4 text-center">
                            <ImageUp className="size-6" />
                            <span className="text-xs leading-tight">Klik atau taruh file</span>
                        </div>
                    )}
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept={acceptedFormats}
                    onChange={handleInputChange}
                    className="hidden"
                />

                <div className="flex flex-1 flex-col gap-2">
                    <p className="text-muted-foreground text-xs">{acceptedFormats.replace(/,/g, ', ')}</p>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-lg border border-primary/30 px-3.5 py-2 text-sm font-medium transition-all active:scale-95"
                        >
                            <Upload className="size-4" />
                            {selectedFile ? 'Ganti File' : 'Pilih File'}
                        </button>

                        {selectedFile && (
                            <button
                                type="button"
                                onClick={handleSave}
                                disabled={saving === settingKey}
                                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
                            >
                                {saving === settingKey ? <RefreshCw className="size-4 animate-spin" /> : <Save className="size-4" />}
                                Simpan
                            </button>
                        )}

                        {hasImage && !selectedFile && (
                            <button
                                type="button"
                                onClick={handleRemove}
                                disabled={saving === settingKey}
                                className="hover:bg-lighterror text-error inline-flex items-center gap-1.5 rounded-lg border border-error/30 px-3.5 py-2 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
                            >
                                <Trash2 className="size-4" />
                                Hapus
                            </button>
                        )}
                    </div>

                    {selectedFile && (
                        <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
                            <CheckCircle2 className="size-3.5 text-amber-500" />
                            {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB) — klik <strong>Simpan</strong> untuk menerapkan
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function SettingsIndex({
    settings,
    backupFiles,
    lastBackup,
    systemInfo,
}: {
    settings: Record<string, Setting[]>;
    backupFiles: BackupFile[];
    lastBackup: string | null;
    systemInfo: SystemInfo;
}) {
    const flash = usePage().props.flash as Record<string, string> | undefined;
    const [activeTab, setActiveTab] = useState('general');
    const [dirty, setDirty] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState<string | null>(null);
    const [confirmAction, setConfirmAction] = useState<{
        type: string;
        title: string;
        message: string;
        extra?: Record<string, string>;
    } | null>(null);

    const allSettings = Object.values(settings).flat();

    const getSetting = useCallback(
        (key: string) => allSettings.find((s) => s.key === key),
        [allSettings],
    );

    const settingValue = useCallback(
        (key: string, fallback = '') => {
            const s = getSetting(key);
            if (dirty[s?.id ?? ''] !== undefined) return dirty[s?.id ?? ''];
            return s?.value ?? fallback;
        },
        [getSetting, dirty],
    );

    const setValue = useCallback((key: string, value: string) => {
        const s = allSettings.find((x) => x.key === key);
        if (s) setDirty((prev) => ({ ...prev, [s.id]: value }));
    }, [allSettings]);

    const isDirty = useCallback(
        (key: string) => {
            const s = getSetting(key);
            return s ? dirty[s.id] !== undefined && dirty[s.id] !== s.value : false;
        },
        [getSetting, dirty],
    );

    const saveSetting = useCallback(
        (key: string) => {
            const s = getSetting(key);
            if (!s) return;
            const value = dirty[s.id] ?? s.value;
            setSaving(key);
            router.post(route('admin.settings.update'), { key, value }, {
                preserveState: true,
                preserveScroll: true,
                onFinish: () => setSaving(null),
                onSuccess: () => setDirty((prev) => { const n = { ...prev }; delete n[s.id]; return n; }),
            });
        },
        [getSetting, dirty],
    );

    const handleImageUpload = useCallback((key: string, file: File | null) => {
        setSaving(key);
        if (file === null) {
            router.post(route('admin.settings.update'), { key, value: '' }, {
                preserveState: true,
                preserveScroll: true,
                onFinish: () => setSaving(null),
                onSuccess: () => {
                    const s = getSetting(key);
                    if (s) setDirty((prev) => { const n = { ...prev }; delete n[s.id]; return n; });
                },
            });
            return;
        }
        const formData = new FormData();
        formData.append('key', key);
        formData.append('value', file);
        router.post(route('admin.settings.update'), formData, {
            preserveState: true,
            preserveScroll: true,
            onFinish: () => setSaving(null),
            onSuccess: () => {
                const s = getSetting(key);
                if (s) setDirty((prev) => { const n = { ...prev }; delete n[s.id]; return n; });
            },
        });
    }, [getSetting]);

    const executeConfirm = useCallback(() => {
        if (!confirmAction) return;
        const action = confirmAction;
        setConfirmAction(null);
        if (action.type === 'backup') {
            router.post(route('admin.settings.backup'), {}, { preserveState: true, preserveScroll: true });
        } else if (action.type === 'restore') {
            router.post(route('admin.settings.restore'), action.extra ?? {}, { preserveState: true, preserveScroll: true });
        } else if (action.type === 'delete-backup') {
            router.delete(route('admin.settings.backup.delete', action.extra?.filename ?? ''), { preserveState: true, preserveScroll: true });
        } else if (action.type === 'clear-cache') {
            router.post(route('admin.settings.clear-cache'), {}, { preserveState: true, preserveScroll: true });
        }
    }, [confirmAction]);

    function renderField(key: string, label: string) {
        const s = getSetting(key);
        const v = settingValue(key);
        const T = key === 'institution_address' ? 'textarea'
            : key === 'default_disk' ? 'select'
            : key === 'allowed_file_types' ? 'text'
            : key === 'default_pagination' || key === 'password_min_length' || key === 'session_timeout_minutes' || key === 'max_login_attempts' || key === 'max_upload_size_mb' ? 'number'
            : 'text';

        return (
            <div className="space-y-1.5">
                <label className="text-foreground text-sm font-medium">{label}</label>
                {s?.deskripsi && <p className="text-muted-foreground mb-1 text-xs">{s.deskripsi}</p>}
                <div className="flex items-start gap-2">
                    {T === 'textarea' ? (
                        <textarea
                            value={v}
                            onChange={(e) => setValue(key, e.target.value)}
                            rows={3}
                            className="border-input focus:border-primary w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-none outline-hidden ring-0 transition-colors"
                        />
                    ) : T === 'select' ? (
                        <select
                            value={v}
                            onChange={(e) => setValue(key, e.target.value)}
                            className="border-input focus:border-primary w-full rounded-md border bg-transparent px-3 py-2.5 text-sm shadow-none outline-hidden ring-0 transition-colors"
                        >
                            {diskOptions.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                    ) : (
                        <input
                            type={T === 'number' ? 'number' : 'text'}
                            value={v}
                            onChange={(e) => setValue(key, e.target.value)}
                            className="border-input focus:border-primary w-full rounded-md border bg-transparent px-3 py-2.5 text-sm shadow-none outline-hidden ring-0 transition-colors"
                        />
                    )}
                    {isDirty(key) && (
                        <button
                            type="button"
                            onClick={() => saveSetting(key)}
                            disabled={saving === key}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex shrink-0 items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
                        >
                            {saving === key ? <RefreshCw className="size-4 animate-spin" /> : <Save className="size-4" />}
                        </button>
                    )}
                </div>
            </div>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pengaturan" />
            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="card-title">Pengaturan</h1>
                    <p className="text-muted-foreground mt-1 text-xs">Konfigurasi aplikasi</p>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div className="border-ld border-b bg-card flex gap-0 overflow-hidden rounded-lg border shadow-none">
                    {TABS.map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex flex-1 items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-all ${
                                    activeTab === tab.id
                                        ? 'bg-primary text-primary-foreground'
                                        : 'hover:bg-lightprimary text-muted-foreground hover:text-primary'
                                }`}
                            >
                                <Icon className="size-4" />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {activeTab === 'general' && (
                    <div className="flex flex-col gap-6">
                        <CardBox title="Branding" subtitle="Logo dan ikon yang tampil di header aplikasi & tab browser">
                            <div className="flex flex-col gap-4 p-5">
                                <BrandingUploader
                                    settingKey="app_logo"
                                    label="Logo Web"
                                    description="Tampil di sidebar dan header aplikasi"
                                    acceptedFormats="image/png,image/svg+xml,image/jpeg,image/webp"
                                    currentValue={settingValue('app_logo')}
                                    saving={saving}
                                    onUpload={handleImageUpload}
                                    variant="logo"
                                />
                                <BrandingUploader
                                    settingKey="app_favicon"
                                    label="Favicon / Ikon Tab"
                                    description="Tampil di tab browser sebagai ikon kecil"
                                    acceptedFormats="image/png,image/svg+xml,image/x-icon,image/jpeg,image/webp"
                                    currentValue={settingValue('app_favicon')}
                                    saving={saving}
                                    onUpload={handleImageUpload}
                                    variant="favicon"
                                />
                            </div>
                        </CardBox>

                        <CardBox title="Data Dasar" subtitle="Informasi dasar aplikasi">
                            <div className="space-y-5 p-6">
                                <div className="grid gap-5 sm:grid-cols-2">
                                    {renderField('app_name', 'Nama Aplikasi')}
                                    {renderField('default_pagination', 'Default Pagination')}
                                </div>
                                {renderField('app_description', 'Deskripsi Aplikasi')}
                            </div>
                        </CardBox>

                        <CardBox title="Identitas Instansi" subtitle="Data dan informasi instansi pengelola">
                            <div className="space-y-5 p-6">
                                <div className="grid gap-5 sm:grid-cols-2">
                                    {renderField('institution_name', 'Nama Instansi')}
                                    {renderField('institution_phone', 'Nomor Telepon')}
                                </div>
                                {renderField('institution_address', 'Alamat Instansi')}
                                {renderField('institution_email', 'Email Instansi')}
                            </div>
                        </CardBox>
                    </div>
                )}

                {activeTab === 'security' && (
                    <CardBox title="Pengaturan Keamanan" subtitle="Kebijakan password dan sesi pengguna">
                        <div className="space-y-5 p-6">
                            {renderField('password_min_length', 'Minimal Panjang Password')}
                            {renderField('session_timeout_minutes', 'Sesi Timeout (menit)')}
                            {renderField('max_login_attempts', 'Maksimal Percobaan Login')}
                        </div>
                    </CardBox>
                )}

                {activeTab === 'storage' && (
                    <CardBox title="Pengaturan Penyimpanan" subtitle="Konfigurasi upload dan penyimpanan file">
                        <div className="space-y-5 p-6">
                            {renderField('default_disk', 'Default Storage Disk')}
                            {renderField('max_upload_size_mb', 'Maksimal Ukuran Upload (MB)')}
                            {renderField('allowed_file_types', 'Tipe File yang Diizinkan')}
                        </div>
                    </CardBox>
                )}

                {activeTab === 'backup' && (
                    <div className="flex flex-col gap-6">
                        <CardBox title="Backup & Restore Database" subtitle="Kelola cadangan database">
                            <div className="p-6">
                                <div className="mb-4">
                                    <span className="text-muted-foreground text-sm">Backup terakhir: </span>
                                    <span className="text-sm font-medium">
                                        {lastBackup ? formatDateTime(lastBackup) : 'Belum pernah'}
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setConfirmAction({ type: 'backup', title: 'Buat Backup', message: 'Buat backup database sekarang?' })}
                                        className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-all active:scale-95"
                                    >
                                        <Upload className="size-4" />
                                        Backup Sekarang
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setConfirmAction({ type: 'restore', title: 'Restore Database', message: 'Restore database dari backup terakhir? Data saat ini akan ditimpa.' })}
                                        disabled={!lastBackup}
                                        className="hover:bg-lightprimary text-primary inline-flex items-center gap-2 rounded-lg border border-primary/30 px-5 py-2.5 text-sm font-medium transition-all disabled:opacity-50"
                                    >
                                        <ArrowDownToLine className="size-4" />
                                        Restore Terakhir
                                    </button>
                                </div>
                            </div>
                        </CardBox>

                        <CardBox title="File Backup" subtitle="Daftar file cadangan database">
                            {backupFiles.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-ld border-b">
                                                <th className="text-muted-foreground px-6 py-3 text-xs font-semibold tracking-wide uppercase">Nama File</th>
                                                <th className="text-muted-foreground px-6 py-3 text-xs font-semibold tracking-wide uppercase">Ukuran</th>
                                                <th className="text-muted-foreground px-6 py-3 text-xs font-semibold tracking-wide uppercase">Tanggal</th>
                                                <th className="text-muted-foreground px-6 py-3 text-xs font-semibold tracking-wide uppercase">Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {backupFiles.map((file) => (
                                                <tr key={file.name} className="border-ld border-b transition-colors hover:bg-lightprimary/50">
                                                    <td className="px-6 py-3 text-sm font-medium">{file.name}</td>
                                                    <td className="text-muted-foreground px-6 py-3 text-xs">{formatFileSize(file.size)}</td>
                                                    <td className="text-muted-foreground px-6 py-3 text-xs">
                                                        {formatDateTime(new Date(file.last_modified * 1000).toISOString())}
                                                    </td>
                                                    <td className="px-6 py-3">
                                                        <div className="flex items-center gap-1">
                                                            <button
                                                                type="button"
                                                                onClick={() => setConfirmAction({ type: 'restore', title: 'Restore Database', message: `Restore database dari ${file.name}? Data saat ini akan ditimpa.`, extra: { file: file.name } })}
                                                                className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors"
                                                            >
                                                                <Download className="size-3.5" />
                                                                Restore
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => setConfirmAction({ type: 'delete-backup', title: 'Hapus Backup', message: `Hapus file backup ${file.name}?`, extra: { filename: file.name } })}
                                                                className="hover:bg-lighterror text-error inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors"
                                                            >
                                                                <Trash2 className="size-3.5" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="p-6">
                                    <EmptyState icon={Database} title="Belum ada backup" description="Backup database belum pernah dibuat." />
                                </div>
                            )}
                        </CardBox>
                    </div>
                )}

                {activeTab === 'system' && (
                    <div className="flex flex-col gap-6">
                        <CardBox title="Informasi Sistem" subtitle="Versi dan konfigurasi environment">
                            <div className="divide-ld divide-y px-6">
                                {[
                                    { label: 'PHP Version', value: systemInfo.php_version, icon: Activity, color: 'from-info/20 to-info/5 text-info' },
                                    { label: 'Laravel Version', value: systemInfo.laravel_version, icon: Wrench, color: 'from-primary/20 to-primary/5 text-primary' },
                                    { label: 'Database', value: systemInfo.database, icon: Database, color: 'from-success/20 to-success/5 text-success' },
                                    { label: 'Environment', value: systemInfo.environment, icon: Globe, color: 'from-warning/20 to-warning/5 text-warning' },
                                    { label: 'Debug Mode', value: systemInfo.debug_mode ? 'Enabled' : 'Disabled', icon: Shield, color: systemInfo.debug_mode ? 'from-error/20 to-error/5 text-error' : 'from-success/20 to-success/5 text-success' },
                                ].map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <div key={item.label} className="flex items-center gap-4 py-3">
                                            <span className={`flex size-10 items-center justify-center rounded-lg bg-gradient-to-br ${item.color}`}>
                                                <Icon className="size-5" />
                                            </span>
                                            <div>
                                                <p className="text-muted-foreground text-xs">{item.label}</p>
                                                <p className="text-sm font-medium">{item.value}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </CardBox>

                        <CardBox title="Pemeliharaan" subtitle="Bersihkan cache dan optimasi aplikasi">
                            <div className="p-6">
                                <button
                                    type="button"
                                    onClick={() => setConfirmAction({ type: 'clear-cache', title: 'Bersihkan Cache', message: 'Bersihkan semua cache aplikasi? (cache:clear, config:clear, view:clear)' })}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-all active:scale-95"
                                >
                                    <RefreshCw className="size-4" />
                                    Clear Cache
                                </button>
                            </div>
                        </CardBox>
                    </div>
                )}

                <ConfirmDialog
                    open={confirmAction !== null}
                    onClose={() => setConfirmAction(null)}
                    onConfirm={executeConfirm}
                    title={confirmAction?.title ?? ''}
                    message={confirmAction?.message ?? ''}
                    confirmLabel="Ya, lanjutkan"
                    variant="danger"
                />
            </div>
        </AppLayout>
    );
}

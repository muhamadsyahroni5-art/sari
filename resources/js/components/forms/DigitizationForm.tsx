import { Calendar, FileText, Save, ScanLine, Settings, Trash2, Users } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { FormEventHandler } from 'react';

interface Archive {
    id: number;
    nomor_arsip: string;
    judul_arsip: string;
}

interface FormData {
    nomor_register: string;
    archive_id: string;
    jumlah_berkas: string;
    satuan: string;
    kondisi_fisik: string;
    jenis_alih_media: string;
    media_asal: string;
    media_hasil: string;
    resolusi: string;
    dasar_hukum: string;
    tgl_mulai: string;
    tgl_selesai: string;
    ketua_tim: string;
    anggota_tim: string[];
    catatan: string;
}

interface FormErrors {
    [key: string]: string;
}

interface Props {
    archives: Archive[];
    data: FormData;
    setData: (field: string, value: unknown) => void;
    errors: FormErrors;
    processing: boolean;
    onSubmit: FormEventHandler;
    submitLabel: string;
}

function inputClass(errors: FormErrors, field: string) {
    return `border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none ${errors[field] ? 'border-destructive' : ''}`;
}

function errorMsg(errors: FormErrors, field: string) {
    return errors[field]
        ? <p className="flex items-center gap-1 text-xs text-red-500"><span className="inline-block size-1 rounded-full bg-red-500" />{errors[field]}</p>
        : null;
}

export default function DigitizationForm({ archives, data, setData, errors, processing, onSubmit, submitLabel }: Props) {
    function section(icon: React.ReactNode, title: string, subtitle: string, children: React.ReactNode) {
        return (
            <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
                <div className="flex items-center gap-3 border-b px-6 py-4">
                    <div className="bg-primary/10 flex size-10 items-center justify-center rounded-lg">{icon}</div>
                    <div>
                        <p className="text-sm font-semibold">{title}</p>
                        <p className="text-muted-foreground text-xs">{subtitle}</p>
                    </div>
                </div>
                <div className="p-6">{children}</div>
            </div>
        );
    }

    return (
        <form onSubmit={onSubmit} className="w-full space-y-6">
            {section(
                <ScanLine className="text-primary size-5" />,
                'Identitas Registrasi',
                'Nomor register dan arsip yang akan dialihmediakan',
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <label htmlFor="nomor_register" className="text-sm font-medium">Nomor Register <span className="text-destructive"> *</span></label>
                        <input id="nomor_register" type="text" value={data.nomor_register} onChange={(e) => setData('nomor_register', e.target.value)} className={inputClass(errors, 'nomor_register')} placeholder="Masukkan nomor register" />
                        {errorMsg(errors, 'nomor_register')}
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="archive_id" className="text-sm font-medium">Pilih Arsip <span className="text-destructive"> *</span></label>
                        <select id="archive_id" value={data.archive_id} onChange={(e) => setData('archive_id', e.target.value)} className={inputClass(errors, 'archive_id')}>
                            <option value="">Pilih arsip</option>
                            {archives.map((a) => (
                                <option key={a.id} value={a.id}>{a.nomor_arsip} - {a.judul_arsip}</option>
                            ))}
                        </select>
                        {errorMsg(errors, 'archive_id')}
                    </div>
                </div>,
            )}

            {section(
                <Settings className="text-primary size-5" />,
                'Jenis & Metode Alih Media',
                'Informasi jenis, media asal/hasil, dan dasar hukum',
                <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <div className="space-y-2">
                            <label htmlFor="jenis_alih_media" className="text-sm font-medium">Jenis Alih Media</label>
                            <select id="jenis_alih_media" value={data.jenis_alih_media} onChange={(e) => setData('jenis_alih_media', e.target.value)} className={inputClass(errors, 'jenis_alih_media')}>
                                <option value="scan">Scan / Pemindaian</option>
                                <option value="foto">Fotografi Digital</option>
                                <option value="microfilm">Microfilm</option>
                                <option value="elektronik">Media Elektronik</option>
                            </select>
                            {errorMsg(errors, 'jenis_alih_media')}
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="media_asal" className="text-sm font-medium">Media Asal</label>
                            <input id="media_asal" type="text" value={data.media_asal} onChange={(e) => setData('media_asal', e.target.value)} className={inputClass(errors, 'media_asal')} placeholder="Contoh: Kertas, Film" />
                            {errorMsg(errors, 'media_asal')}
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="media_hasil" className="text-sm font-medium">Media Hasil</label>
                            <input id="media_hasil" type="text" value={data.media_hasil} onChange={(e) => setData('media_hasil', e.target.value)} className={inputClass(errors, 'media_hasil')} placeholder="Contoh: PDF, TIFF" />
                            {errorMsg(errors, 'media_hasil')}
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="resolusi" className="text-sm font-medium">Resolusi</label>
                            <input id="resolusi" type="text" value={data.resolusi} onChange={(e) => setData('resolusi', e.target.value)} className={inputClass(errors, 'resolusi')} placeholder="Contoh: 300 DPI" />
                            {errorMsg(errors, 'resolusi')}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="dasar_hukum" className="text-sm font-medium">Dasar Hukum</label>
                        <textarea id="dasar_hukum" value={data.dasar_hukum} onChange={(e) => setData('dasar_hukum', e.target.value)} rows={3} className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none" placeholder="Dasar hukum pelaksanaan alih media (opsional)" />
                        {errorMsg(errors, 'dasar_hukum')}
                    </div>
                </div>,
            )}

            {section(
                <Users className="text-primary size-5" />,
                'Tim Pelaksana & Timeline',
                'Ketua tim, anggota, dan jadwal pelaksanaan',
                <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div className="space-y-2">
                            <label htmlFor="ketua_tim" className="text-sm font-medium">Ketua Tim</label>
                            <input id="ketua_tim" type="text" value={data.ketua_tim} onChange={(e) => setData('ketua_tim', e.target.value)} className={inputClass(errors, 'ketua_tim')} placeholder="Nama ketua tim" />
                            {errorMsg(errors, 'ketua_tim')}
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="tgl_mulai" className="text-sm font-medium">Tanggal Mulai</label>
                            <input id="tgl_mulai" type="date" value={data.tgl_mulai} onChange={(e) => setData('tgl_mulai', e.target.value)} className={inputClass(errors, 'tgl_mulai')} />
                            {errorMsg(errors, 'tgl_mulai')}
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="tgl_selesai" className="text-sm font-medium">Tanggal Selesai</label>
                            <input id="tgl_selesai" type="date" value={data.tgl_selesai} onChange={(e) => setData('tgl_selesai', e.target.value)} className={inputClass(errors, 'tgl_selesai')} />
                            {errorMsg(errors, 'tgl_selesai')}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium">Anggota Tim</label>
                            <button type="button" onClick={() => setData('anggota_tim', [...data.anggota_tim, ''])} className="text-primary hover:bg-primary/10 inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-medium transition-all">
                                <svg className="size-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                                Tambah Anggota
                            </button>
                        </div>
                        {data.anggota_tim.map((anggota, index) => (
                            <div key={index} className="flex items-center gap-2">
                                <input type="text" value={anggota} onChange={(e) => { const u = [...data.anggota_tim]; u[index] = e.target.value; setData('anggota_tim', u); }} className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none" placeholder={`Anggota ${index + 1}`} />
                                <button type="button" onClick={() => setData('anggota_tim', data.anggota_tim.filter((_, i) => i !== index))} className="text-destructive hover:bg-destructive/10 inline-flex size-10 items-center justify-center rounded-lg transition-all"><Trash2 className="size-4" /></button>
                            </div>
                        ))}
                        {errorMsg(errors, 'anggota_tim')}
                    </div>
                </div>,
            )}

            {section(
                <Calendar className="text-primary size-5" />,
                'Detail Arsip',
                'Kondisi fisik dan jumlah arsip',
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <label htmlFor="kondisi_fisik" className="text-sm font-medium">Kondisi Fisik</label>
                        <select id="kondisi_fisik" value={data.kondisi_fisik} onChange={(e) => setData('kondisi_fisik', e.target.value)} className={inputClass(errors, 'kondisi_fisik')}>
                            <option value="baik">Baik</option>
                            <option value="rapuh">Rapuh</option>
                            <option value="rusak">Rusak</option>
                        </select>
                        {errorMsg(errors, 'kondisi_fisik')}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label htmlFor="jumlah_berkas" className="text-sm font-medium">Jumlah</label>
                            <input id="jumlah_berkas" type="number" min={0} value={data.jumlah_berkas} onChange={(e) => setData('jumlah_berkas', e.target.value)} className={inputClass(errors, 'jumlah_berkas')} placeholder="0" />
                            {errorMsg(errors, 'jumlah_berkas')}
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="satuan" className="text-sm font-medium">Satuan</label>
                            <select id="satuan" value={data.satuan} onChange={(e) => setData('satuan', e.target.value)} className={inputClass(errors, 'satuan')}>
                                <option value="berkas">Berkas</option>
                                <option value="dokumen">Dokumen</option>
                                <option value="foto">Foto</option>
                                <option value="buku">Buku</option>
                                <option value="map">Map</option>
                                <option value="gulungan">Gulungan</option>
                                <option value="bendel">Bendel</option>
                                <option value="eksemplar">Eksemplar</option>
                                <option value="lembar">Lembar</option>
                            </select>
                            {errorMsg(errors, 'satuan')}
                        </div>
                    </div>
                </div>,
            )}

            {section(
                <FileText className="text-primary size-5" />,
                'Keterangan',
                'Catatan tambahan',
                <div className="w-full space-y-2">
                    <label htmlFor="catatan" className="text-sm font-medium">Catatan</label>
                    <textarea id="catatan" value={data.catatan} onChange={(e) => setData('catatan', e.target.value)} rows={4} className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex w-full rounded-lg border px-3 py-2 text-sm transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none" placeholder="Catatan tambahan (opsional)" />
                    {errorMsg(errors, 'catatan')}
                </div>,
            )}

            <div className="flex items-center gap-3 border-t pt-4">
                <button type="submit" disabled={processing} className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-medium transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100">
                    <Save className="size-4" />
                    {processing ? 'Menyimpan...' : submitLabel}
                </button>
                <Link href="/admin/digitizations" className="hover:bg-muted text-muted-foreground hover:text-foreground inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all">
                    Batal
                </Link>
            </div>
        </form>
    );
}

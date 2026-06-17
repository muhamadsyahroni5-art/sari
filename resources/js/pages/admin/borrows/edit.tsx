import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Calendar, FileText, Save, User } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Peminjaman', href: '/admin/borrows' },
  { title: 'Edit Peminjaman', href: '' },
];

interface ArchiveRef {
  judul_arsip: string;
  nomor_arsip: string;
}

interface BorrowEditData {
  id: number;
  status: string;
  alasan_peminjaman: string;
  tanggal_pinjam: string | null;
  batas_waktu: string | null;
  nama_peminjam: string | null;
  nip_peminjam: string | null;
  unit_peminjam: string | null;
  telepon_peminjam: string | null;
  bukti_peminjaman: string | null;
  bukti_peminjaman_url: string | null;
  catatan_persetujuan: string | null;
  archive: ArchiveRef | null;
}

export default function BorrowsEdit({ borrow }: { borrow: BorrowEditData }) {
  const { props } = usePage();
  const flash = props.flash as Record<string, string> | undefined;
  const permissions = ((props.auth as { permissions?: string[] } | undefined)?.permissions) ?? [];
  const canApprove = permissions.includes('borrows.approve');
  const { data, setData, post, processing, errors } = useForm({
    alasan_peminjaman: borrow.alasan_peminjaman ?? '',
    tanggal_pinjam: borrow.tanggal_pinjam ?? '',
    batas_waktu: borrow.batas_waktu ?? '',
    nama_peminjam: borrow.nama_peminjam ?? '',
    nip_peminjam: borrow.nip_peminjam ?? '',
    unit_peminjam: borrow.unit_peminjam ?? '',
    telepon_peminjam: borrow.telepon_peminjam ?? '',
    _method: 'PUT',
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    post(`/admin/borrows/${borrow.id}`);
  }

  function inputClass(error?: string) {
    return `rounded-lg border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none flex h-10 w-full border px-3 py-2 text-sm ${error ? 'border-red-500' : ''}`;
  }

  function errMsg(key: string) {
    if (!errors[key as keyof typeof errors]) return null;
    return (
      <p className="flex items-center gap-1.5 text-xs text-red-500">
        <span className="inline-block size-1 rounded-full bg-red-500" />
        {errors[key as keyof typeof errors]}
      </p>
    );
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Edit Peminjaman" />
      <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/borrows"
            className="hover:bg-muted inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="size-4" />
            Kembali
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Edit Peminjaman</h1>
            <p className="text-muted-foreground text-sm">Perbarui data peminjaman arsip</p>
          </div>
        </div>

        <FlashMessages success={flash?.success} error={flash?.error} />

        {borrow.status === 'needs_revision' && (
          <div className="rounded-lg border border-warning/30 bg-warning/5 p-4 text-sm">
            <p className="font-medium text-warning-emphasis">Permohonan ditolak, silakan perbaiki data dan ajukan ulang.</p>
            {borrow.catatan_persetujuan && (
              <div className="bg-warning/10 mt-3 rounded-md border border-warning/20 p-3">
                <p className="text-warning-emphasis mb-1 text-xs font-semibold uppercase tracking-wider">Catatan Penolakan</p>
                <p className="text-foreground text-sm">{borrow.catatan_persetujuan}</p>
              </div>
            )}
            <p className="text-muted-foreground mt-3">
              Setelah menyimpan perubahan, status permohonan akan kembali menjadi "Menunggu" untuk diproses.
            </p>
          </div>
        )}

        <form onSubmit={submit} className="space-y-6">
          <CardBox>
            <div className="p-6">
              <div className="mb-6">
                <h2 className="font-semibold">Edit Data Peminjaman</h2>
                <p className="text-muted-foreground mt-1 text-xs">
                  Arsip: {borrow.archive?.judul_arsip} ({borrow.archive?.nomor_arsip})
                </p>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="alasan_peminjaman" className="text-sm font-medium">
                    <FileText className="text-muted-foreground mr-1 inline size-3.5" />
                    Alasan Peminjaman
                  </label>
                  <textarea
                    id="alasan_peminjaman"
                    value={data.alasan_peminjaman}
                    onChange={(e) => setData('alasan_peminjaman', e.target.value)}
                    rows={4}
                    className={`${inputClass(errors.alasan_peminjaman)} h-auto min-h-[100px]`}
                    placeholder="Tulis alasan peminjaman arsip"
                  />
                  {errMsg('alasan_peminjaman')}
                </div>

                <div className="space-y-2">
                  <label htmlFor="batas_waktu" className="text-sm font-medium">
                    <Calendar className="text-muted-foreground mr-1 inline size-3.5" />
                    Batas Waktu
                  </label>
                  <input
                    id="batas_waktu"
                    type="date"
                    value={data.batas_waktu}
                    onChange={(e) => setData('batas_waktu', e.target.value)}
                    className={inputClass(errors.batas_waktu)}
                  />
                  {errMsg('batas_waktu')}
                </div>
              </div>
            </div>
          </CardBox>

          {canApprove && (
          <CardBox>
            <div className="p-6">
              <div className="mb-6">
                <h2 className="font-semibold">Data Peminjam</h2>
                <p className="text-muted-foreground mt-1 text-xs">
                  Edit data peminjam jika diperlukan
                </p>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="nama_peminjam" className="text-sm font-medium">
                    <User className="text-muted-foreground mr-1 inline size-3.5" />
                    Nama Peminjam
                  </label>
                  <input
                    id="nama_peminjam"
                    type="text"
                    value={data.nama_peminjam}
                    onChange={(e) => setData('nama_peminjam', e.target.value)}
                    className={inputClass(errors.nama_peminjam)}
                    placeholder="Nama lengkap peminjam"
                  />
                  {errMsg('nama_peminjam')}
                </div>

                <div className="space-y-2">
                  <label htmlFor="nip_peminjam" className="text-sm font-medium">NIP</label>
                  <input
                    id="nip_peminjam"
                    type="text"
                    value={data.nip_peminjam}
                    onChange={(e) => setData('nip_peminjam', e.target.value)}
                    className={inputClass(errors.nip_peminjam)}
                    placeholder="NIP peminjam (opsional)"
                  />
                  {errMsg('nip_peminjam')}
                </div>

                <div className="space-y-2">
                  <label htmlFor="unit_peminjam" className="text-sm font-medium">Unit / Instansi</label>
                  <input
                    id="unit_peminjam"
                    type="text"
                    value={data.unit_peminjam}
                    onChange={(e) => setData('unit_peminjam', e.target.value)}
                    className={inputClass(errors.unit_peminjam)}
                    placeholder="Unit kerja atau instansi"
                  />
                  {errMsg('unit_peminjam')}
                </div>

                <div className="space-y-2">
                  <label htmlFor="telepon_peminjam" className="text-sm font-medium">Telepon</label>
                  <input
                    id="telepon_peminjam"
                    type="text"
                    value={data.telepon_peminjam}
                    onChange={(e) => setData('telepon_peminjam', e.target.value)}
                    className={inputClass(errors.telepon_peminjam)}
                    placeholder="Nomor telepon (opsional)"
                  />
                  {errMsg('telepon_peminjam')}
                </div>
              </div>
            </div>
          </CardBox>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={processing}
              className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
            >
              <Save className="size-4" />
              {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
            <Link
              href={`/admin/borrows/${borrow.id}`}
              className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
            >
              Batal
            </Link>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}

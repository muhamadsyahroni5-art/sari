import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { ArrowLeft, Save } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Peminjaman', href: '/admin/borrows' },
  { title: 'Peminjaman Arsip', href: '/admin/borrows' },
  { title: 'Tambah', href: '/admin/borrows/create' },
];

interface ArchiveOption {
  id: number;
  judul_arsip: string;
  nomor_arsip: string;
  status: string;
}

const statusLabels: Record<string, string> = {
  active: 'Arsip Aktif',
  inactive: 'Arsip Inaktif',
  vital: 'Arsip Vital',
  permanent: 'Arsip Permanen',
};

export default function BorrowsCreate({ archives, selectedStatus }: { archives: ArchiveOption[]; selectedStatus: string }) {
  const { props } = usePage();
  const flash = props.flash as Record<string, string> | undefined;
  const [statusFilter, setStatusFilter] = useState(selectedStatus);
  const { data, setData, post, processing, errors } = useForm({
    archive_id: '',
    alasan_peminjaman: '',
    tanggal_pinjam: '',
    batas_waktu: '',
    nama_peminjam: '',
    nip_peminjam: '',
    unit_peminjam: '',
    telepon_peminjam: '',
  });

  function handleStatusChange(newStatus: string) {
    setStatusFilter(newStatus);
    router.get(`/admin/borrows/create?status=${encodeURIComponent(newStatus)}`, {}, { preserveScroll: true, preserveState: false });
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    post('/admin/borrows');
  }

  function inputClass(error?: string) {
    return `rounded-md border border-input bg-transparent dark:bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary dark:focus:border-primary outline-hidden shadow-none ring-offset-0 ring-transparent ${error ? 'border-error' : ''}`;
  }

  function label(text: string, required?: boolean) {
    return (
      <label className="text-foreground text-sm font-medium">
        {text}
        {required && <span className="text-error"> *</span>}
      </label>
    );
  }

  function errorMsg(msg?: string) {
    return msg ? <p className="text-error mt-1 text-xs">{msg}</p> : null;
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Tambah Peminjaman" />
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/borrows"
            className="hover:bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all"
          >
            <ArrowLeft className="size-4" />
            Kembali
          </Link>
          <div>
            <h1 className="card-title">Tambah Peminjaman</h1>
            <p className="text-muted-foreground mt-0.5 text-xs">Lengkapi form berikut untuk mencatat peminjaman arsip</p>
          </div>
        </div>

        <FlashMessages success={flash?.success} error={flash?.error} />

        <form onSubmit={submit} className="space-y-6">
          <CardBox title="Data Peminjam" subtitle="Identitas orang yang meminjam arsip">
            <div className="p-6">
              <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-2">
                <div className="space-y-2">
                  {label('Nama Peminjam', true)}
                  <input
                    id="nama_peminjam"
                    value={data.nama_peminjam}
                    onChange={(e) => setData('nama_peminjam', e.target.value)}
                    className={inputClass(errors.nama_peminjam)}
                    placeholder="Masukkan nama peminjam"
                  />
                  {errorMsg(errors.nama_peminjam)}
                </div>
                <div className="space-y-2">
                  {label('NIP')}
                  <input
                    id="nip_peminjam"
                    value={data.nip_peminjam}
                    onChange={(e) => setData('nip_peminjam', e.target.value)}
                    className={inputClass(errors.nip_peminjam)}
                    placeholder="Masukkan NIP (jika ada)"
                  />
                  {errorMsg(errors.nip_peminjam)}
                </div>
                <div className="space-y-2">
                  {label('Unit / Instansi', true)}
                  <input
                    id="unit_peminjam"
                    value={data.unit_peminjam}
                    onChange={(e) => setData('unit_peminjam', e.target.value)}
                    className={inputClass(errors.unit_peminjam)}
                    placeholder="Masukkan unit/instansi peminjam"
                  />
                  {errorMsg(errors.unit_peminjam)}
                </div>
                <div className="space-y-2">
                  {label('Telepon')}
                  <input
                    id="telepon_peminjam"
                    value={data.telepon_peminjam}
                    onChange={(e) => setData('telepon_peminjam', e.target.value)}
                    className={inputClass(errors.telepon_peminjam)}
                    placeholder="Masukkan nomor telepon"
                  />
                  {errorMsg(errors.telepon_peminjam)}
                </div>
              </div>
            </div>
          </CardBox>

          <CardBox title="Data Peminjaman" subtitle="Pilih arsip dan lengkapi keterangan peminjaman">
            <div className="p-6">
              <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-2">
                <div className="space-y-2">
                  {label('Kategori Arsip')}
                  <select
                    value={statusFilter}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className={inputClass()}
                  >
                    {Object.entries(statusLabels).map(([val, label]) => (
                      <option key={val} value={val}>{label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-5 space-y-2">
                {label('Arsip', true)}
                <select
                  id="archive_id"
                  value={data.archive_id}
                  onChange={(e) => setData('archive_id', e.target.value)}
                  className={`${inputClass(errors.archive_id)} ${!data.archive_id ? 'text-muted-foreground' : ''}`}
                >
                  <option value="">Pilih arsip yang akan dipinjam</option>
                  {archives.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.judul_arsip} ({a.nomor_arsip})
                    </option>
                  ))}
                </select>
                {errorMsg(errors.archive_id)}
              </div>
              <div className="space-y-2 lg:col-span-2">
                  {label('Perihal', true)}
                  <textarea
                    id="alasan_peminjaman"
                    value={data.alasan_peminjaman}
                    onChange={(e) => setData('alasan_peminjaman', e.target.value)}
                    rows={3}
                    className={`${inputClass(errors.alasan_peminjaman)} min-h-[80px]`}
                    placeholder="Tulis perihal / alasan peminjaman arsip"
                  />
                  {errorMsg(errors.alasan_peminjaman)}
                </div>
                <div className="space-y-2">
                  {label('Tanggal Pinjam', true)}
                  <input
                    id="tanggal_pinjam"
                    type="date"
                    value={data.tanggal_pinjam}
                    onChange={(e) => setData('tanggal_pinjam', e.target.value)}
                    className={inputClass(errors.tanggal_pinjam)}
                  />
                  {errorMsg(errors.tanggal_pinjam)}
                </div>
                <div className="space-y-2">
                  {label('Batas Waktu', true)}
                  <input
                    id="batas_waktu"
                    type="date"
                    value={data.batas_waktu}
                    onChange={(e) => setData('batas_waktu', e.target.value)}
                    className={inputClass(errors.batas_waktu)}
                  />
                  {errorMsg(errors.batas_waktu)}
                </div>
            </div>
          </CardBox>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={processing}
              className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
            >
              <Save className="size-4" />
              {processing ? 'Menyimpan...' : 'Simpan'}
            </button>
            <Link
              href="/admin/borrows"
              className="hover:bg-lightprimary text-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
            >
              Batal
            </Link>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}

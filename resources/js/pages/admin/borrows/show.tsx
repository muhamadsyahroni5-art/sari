import ConfirmDialog from '@/components/confirm-dialog';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  Pencil,
  Printer,
  Shield,
  ShieldAlert,
  Tag,
  Trash2,
  Upload,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Peminjaman', href: '/admin/borrows' },
  { title: 'Detail Peminjaman', href: '' },
];

interface UserRef {
  name: string;
  nip?: string;
  telepon?: string;
  unit?: string;
  email?: string;
}

interface ArchiveDetail {
  id: number;
  judul_arsip: string;
  nomor_arsip: string;
  tahun?: number;
  klasifikasi?: string;
  unit?: string;
  security_level?: string;
  storage_location?: string;
}

interface HistoryItem {
  id: number;
  status_dari: string;
  status_ke: string;
  keterangan: string | null;
  user: UserRef | null;
  created_at: string;
}

interface BorrowDetail {
  id: number;
  status: string;
  status_label: string;
  status_color: string;
  is_overdue: boolean;
  is_terlambat_kembali: boolean;
  is_vital_archive: boolean;
  peminjam_id: number;
  alasan_peminjaman: string;
  tanggal_pinjam: string | null;
  tanggal_kembali: string | null;
  batas_waktu: string | null;
  durasi: number | null;
  catatan_persetujuan: string | null;
  bukti_peminjaman: string | null;
  bukti_peminjaman_url: string | null;
  created_at: string;
  updated_at: string;
  archive: ArchiveDetail | null;
  peminjam: UserRef | null;
  penyetuju: UserRef | null;
  histories: HistoryItem[];
}

function statusBadgeClass(status: string, isOverdue: boolean): string {
  if (isOverdue) return 'bg-lighterror text-error-emphasis';
  const colors: Record<string, string> = {
    requested: 'bg-lightwarning text-warning-emphasis',
    approved: 'bg-lightinfo text-info-emphasis',
    borrowed: 'bg-lightprimary text-primary-emphasis',
    overdue: 'bg-lighterror text-error-emphasis',
    returned: 'bg-lightsuccess text-success-emphasis',
    needs_revision: 'bg-lightwarning text-warning-emphasis',
    rejected: 'bg-lighterror text-error-emphasis',
  };
  return colors[status] || 'bg-muted text-muted-foreground';
}

function statusIcon(status: string) {
  switch (status) {
    case 'requested':
      return Clock;
    case 'approved':
    case 'borrowed':
      return BookOpen;
    case 'returned':
      return CheckCircle2;
    case 'needs_revision':
      return AlertTriangle;
    case 'rejected':
      return X;
    default:
      return Clock;
  }
}

export default function BorrowsShow({ borrow }: { borrow: BorrowDetail }) {
  const { props } = usePage();
  const flash = props.flash as Record<string, string> | undefined;
  const permissions = ((props.auth as { permissions?: string[] } | undefined)?.permissions) ?? [];
  const currentUserId = ((props.auth as { user?: { id: number } } | undefined)?.user)?.id;
  const [confirmAction, setConfirmAction] = useState<{ action: string; label: string; message: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [actionNote, setActionNote] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectNoteText, setRejectNoteText] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const canApprove = permissions.includes('borrows.approve');
  const canReturn = permissions.includes('borrows.return');
  const isCreator = currentUserId === borrow.peminjam_id;

  function handleAction(action: string) {
    if (!confirmAction) return;
    const data = actionNote ? { catatan_persetujuan: actionNote } : {};
    router.post(`/admin/borrows/${borrow.id}/${action}`, data);
    setConfirmAction(null);
    setActionNote('');
  }

  function handleDelete() {
    router.delete(`/admin/borrows/${borrow.id}`);
    setConfirmDelete(false);
  }

  function promptAction(action: string) {
    const labels: Record<string, string> = {
      approve: 'Setujui Peminjaman',
      reject: 'Tolak Peminjaman',
      take: 'Ambil Arsip',
      return: 'Kembalikan Arsip',
    };
    const messages: Record<string, string> = {
      approve: 'Setujui permintaan peminjaman ini? Status akan menjadi "Disetujui". Petugas dapat mengambil arsip secara fisik.',
      reject: 'Tolak permintaan peminjaman ini. Berikan catatan untuk pengirim:',
      take: 'Konfirmasi bahwa arsip telah diambil oleh peminjam? Arsip akan tercatat sebagai dipinjam.',
      return: 'Konfirmasi pengembalian arsip ini? Arsip akan tercatat sebagai dikembalikan.',
    };
    setActionNote('');
    setConfirmAction({ action, label: labels[action], message: messages[action] });
  }

  const StatusIcon = statusIcon(borrow.status);

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Detail Peminjaman" />
      <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/admin/borrows"
              className="hover:bg-muted inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium transition-colors"
            >
              <ArrowLeft className="size-4" />
              Kembali
            </Link>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Detail Peminjaman</h1>
              <p className="text-muted-foreground text-sm">Informasi lengkap peminjaman arsip</p>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ${statusBadgeClass(borrow.status, borrow.is_overdue)}`}
          >
            <StatusIcon className="size-4" />
            {borrow.status_label}
          </span>
        </div>

        <FlashMessages success={flash?.success} error={flash?.error} />

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <CardBox>
              <div className="p-6">
                <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
                  <BookOpen className="size-4" />
                  Informasi Arsip
                </h2>
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground shrink-0">Judul Arsip</dt>
                    <dd className="text-right font-medium">
                      {borrow.archive?.judul_arsip ?? '-'}
                      {borrow.is_vital_archive && (
                        <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-semibold text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                          <ShieldAlert className="size-3" />
                          Arsip Vital
                        </span>
                      )}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground shrink-0">Nomor Arsip</dt>
                    <dd className="text-right">
                      <code className="bg-muted/50 text-muted-foreground rounded px-2 py-0.5 font-mono text-xs">
                        {borrow.archive?.nomor_arsip ?? '-'}
                      </code>
                    </dd>
                  </div>
                  {borrow.archive?.tahun && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground shrink-0">Tahun</dt>
                      <dd className="text-right">{borrow.archive.tahun}</dd>
                    </div>
                  )}
                  {borrow.archive?.klasifikasi && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground shrink-0">
                        <Tag className="text-muted-foreground mr-1 inline size-3" />
                        Klasifikasi
                      </dt>
                      <dd className="text-right">{borrow.archive.klasifikasi}</dd>
                    </div>
                  )}
                  {borrow.archive?.unit && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground shrink-0">Unit</dt>
                      <dd className="text-right">{borrow.archive.unit}</dd>
                    </div>
                  )}
                  {borrow.archive?.security_level && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground shrink-0">
                        <Shield className="text-muted-foreground mr-1 inline size-3" />
                        Tingkat Keamanan
                      </dt>
                      <dd className="text-right">{borrow.archive.security_level}</dd>
                    </div>
                  )}
                  {borrow.archive?.storage_location && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground shrink-0">
                        <MapPin className="text-muted-foreground mr-1 inline size-3" />
                        Lokasi Penyimpanan
                      </dt>
                      <dd className="text-right">{borrow.archive.storage_location}</dd>
                    </div>
                  )}
                </dl>
              </div>
            </CardBox>

            <CardBox>
              <div className="p-6">
                <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
                  <FileText className="size-4" />
                  Detail Peminjaman
                </h2>
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground shrink-0">Alasan Peminjaman</dt>
                    <dd className="text-right max-w-[60%]">{borrow.alasan_peminjaman}</dd>
                  </div>
                  {borrow.catatan_persetujuan && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground shrink-0">
                        {borrow.status === 'needs_revision' || borrow.status === 'rejected' ? 'Catatan Penolakan' : 'Catatan Persetujuan'}
                      </dt>
                      <dd className="text-right max-w-[60%]">{borrow.catatan_persetujuan}</dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground shrink-0">Tanggal Pinjam</dt>
                    <dd className="text-right">{borrow.tanggal_pinjam ?? '-'}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground shrink-0">Batas Waktu</dt>
                    <dd className={`text-right ${borrow.is_overdue ? 'text-error font-medium' : ''}`}>
                      <span className="inline-flex items-center gap-1">
                        {borrow.is_overdue && <AlertTriangle className="size-3.5" />}
                        {borrow.batas_waktu ?? '-'}
                      </span>
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground shrink-0">Tanggal Kembali</dt>
                    <dd className="text-right">
                      <span className="inline-flex items-center gap-1">
                        {borrow.is_terlambat_kembali && <AlertTriangle className="size-3.5 text-error" />}
                        {borrow.tanggal_kembali ?? '-'}
                      </span>
                    </dd>
                  </div>
                  {borrow.is_terlambat_kembali && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground shrink-0"></dt>
                      <dd className="text-right text-error text-xs font-medium">
                        Melebihi batas waktu
                      </dd>
                    </div>
                  )}
                  {borrow.durasi !== null && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-muted-foreground shrink-0">Durasi Peminjaman</dt>
                      <dd className="text-right font-medium">{borrow.durasi} hari</dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground shrink-0">Diajukan Pada</dt>
                    <dd className="text-right">{borrow.created_at}</dd>
                  </div>
                </dl>
              </div>
            </CardBox>

            {borrow.histories.length > 0 && (
              <CardBox>
                <div className="p-6">
                  <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
                    <Clock className="size-4" />
                    Riwayat Status
                  </h2>
                  <div className="space-y-4">
                    {borrow.histories.map((h, idx) => (
                      <div key={h.id} className="relative flex gap-4">
                        {idx < borrow.histories.length - 1 && (
                          <div className="border-muted-foreground/20 absolute top-4 left-2 h-full border-l" />
                        )}
                        <div className="bg-primary/10 flex size-4 shrink-0 items-center justify-center rounded-full">
                          <div className="bg-primary size-2 rounded-full" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">{h.keterangan ?? 'Status berubah'}</p>
                          <p className="text-muted-foreground text-xs">
                            {h.user?.name ?? 'Sistem'} &middot; {h.created_at}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardBox>
            )}
          </div>

          <div className="space-y-6">
            <CardBox>
              <div className="p-6">
                <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
                  <User className="size-4" />
                  Peminjam
                </h2>
                <p className="text-sm font-medium">{borrow.nama_peminjam ?? '-'}</p>
                {borrow.nip_peminjam && (
                  <p className="text-muted-foreground mt-1 text-xs">NIP. {borrow.nip_peminjam}</p>
                )}
                {borrow.telepon_peminjam && (
                  <p className="text-muted-foreground mt-0.5 text-xs">Telp. {borrow.telepon_peminjam}</p>
                )}
                {borrow.unit_peminjam && (
                  <p className="text-muted-foreground mt-0.5 text-xs">{borrow.unit_peminjam}</p>
                )}
              </div>
            </CardBox>

            {borrow.peminjam && (
              <CardBox>
                <div className="p-6">
                  <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
                    <User className="size-4" />
                    Petugas Input
                  </h2>
                  <p className="text-sm font-medium">{borrow.peminjam.name}</p>
                  {borrow.peminjam.nip && (
                    <p className="text-muted-foreground mt-1 text-xs">NIP. {borrow.peminjam.nip}</p>
                  )}
                </div>
              </CardBox>
            )}

            {borrow.penyetuju && (
              <CardBox>
                <div className="p-6">
                  <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
                    <UserCheck className="size-4" />
                    Penyetuju
                  </h2>
                  <p className="text-sm font-medium">{borrow.penyetuju.name}</p>
                  {borrow.penyetuju.nip && (
                    <p className="text-muted-foreground mt-1 text-xs">NIP. {borrow.penyetuju.nip}</p>
                  )}
                </div>
              </CardBox>
            )}

            {borrow.bukti_peminjaman && (
              <CardBox>
                <div className="p-6">
                  <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
                    <FileText className="size-4" />
                    Bukti Peminjaman
                  </h2>
                  <a
                    href={borrow.bukti_peminjaman_url ?? '#'}
                    target="_blank"
                    className="bg-primary/10 text-primary hover:bg-primary/20 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium transition-all"
                    rel="noreferrer"
                  >
                    <FileText className="size-4" />
                    {borrow.bukti_peminjaman.split('/').pop()}
                  </a>
                  {(isCreator && (borrow.status === 'requested' || borrow.status === 'needs_revision') || canApprove) && (
                    <button
                      onClick={() => { setUploadFile(null); setShowUploadModal(true); }}
                      className="hover:bg-muted mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors"
                    >
                      <Upload className="size-4" />
                      Ganti Bukti
                    </button>
                  )}
                </div>
              </CardBox>
            )}

            {!borrow.bukti_peminjaman && (borrow.status === 'requested' || borrow.status === 'needs_revision') && isCreator && (
              <CardBox>
                <div className="p-6">
                  <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
                    <Upload className="size-4" />
                    Bukti Peminjaman
                  </h2>
                  <p className="text-muted-foreground mb-3 text-xs">
                    Cetak surat peminjaman, minta tanda tangan, lalu upload scan sebagai bukti
                  </p>
                  <button
                    onClick={() => { setUploadFile(null); setShowUploadModal(true); }}
                    className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                  >
                    <Upload className="size-4" />
                    Upload Bukti
                  </button>
                </div>
              </CardBox>
            )}

            {!borrow.bukti_peminjaman && borrow.status === 'requested' && canApprove && !isCreator && (
              <CardBox>
                <div className="p-6">
                  <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
                    <Upload className="size-4" />
                    Bukti Peminjaman
                  </h2>
                  <p className="text-warning-emphasis bg-warning/10 rounded-md p-3 text-xs">
                    Menunggu petugas upload bukti peminjaman sebelum dapat disetujui
                  </p>
                </div>
              </CardBox>
            )}

            <CardBox>
              <div className="p-6">
                <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
                  <Calendar className="size-4" />
                  Aksi
                </h2>
                <div className="space-y-2">
                  {borrow.status === 'requested' && canApprove && borrow.bukti_peminjaman && (
                    <>
                      <button
                        onClick={() => promptAction('approve')}
                        className="bg-success text-success-foreground hover:bg-success/90 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                      >
                        <Check className="size-4" />
                        Setujui
                      </button>
                      <button
                        onClick={() => { setRejectNoteText(''); setShowRejectModal(true); }}
                        className="bg-error text-error-foreground hover:bg-error/90 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                      >
                        <X className="size-4" />
                        Tolak
                      </button>
                    </>
                  )}
                  {borrow.status === 'needs_revision' && isCreator && (
                    <>
                      <Link
                        href={`/admin/borrows/${borrow.id}/edit`}
                        className="bg-warning text-warning-foreground hover:bg-warning/90 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                      >
                        <Pencil className="size-4" />
                        Ajukan Ulang
                      </Link>
                      <button
                        onClick={() => router.post(`/admin/borrows/${borrow.id}/accept-rejection`)}
                        className="bg-error/10 text-error hover:bg-error/20 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium transition-all"
                      >
                        <X className="size-4" />
                        Terima Penolakan
                      </button>
                    </>
                  )}
                  {borrow.status === 'approved' && canReturn && (
                    <button
                      onClick={() => promptAction('take')}
                      className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                    >
                      <CheckCircle2 className="size-4" />
                      Ambil Arsip
                    </button>
                  )}
                  {borrow.status === 'borrowed' && canReturn && (
                    <button
                      onClick={() => promptAction('return')}
                      className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                    >
                      <CheckCircle2 className="size-4" />
                      Kembalikan Arsip
                    </button>
                  )}
                  <a
                    href={`/admin/borrows/${borrow.id}/print-letter`}
                    target="_blank"
                    className="hover:bg-muted inline-flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors"
                  >
                    <Printer className="size-4" />
                    Cetak Surat Peminjaman
                  </a>
                  {(borrow.status === 'requested' || canApprove) && (
                    <Link
                      href={`/admin/borrows/${borrow.id}/edit`}
                      className="hover:bg-muted inline-flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors"
                    >
                      <Pencil className="size-4" />
                      Edit Peminjaman
                    </Link>
                  )}
                  {canApprove && (
                    <button
                      onClick={() => setConfirmDelete(true)}
                      className="bg-error/10 text-error hover:bg-error/20 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium transition-all"
                    >
                      <Trash2 className="size-4" />
                      Hapus Peminjaman
                    </button>
                  )}
                </div>
              </div>
            </CardBox>

            {borrow.is_vital_archive && (
              <div className="border-purple-200 bg-purple-50 flex items-start gap-3 rounded-lg border p-4 dark:border-purple-900/30 dark:bg-purple-900/10">
                <ShieldAlert className="mt-0.5 size-5 shrink-0 text-purple-600 dark:text-purple-400" />
                <div>
                  <p className="text-sm font-semibold text-purple-700 dark:text-purple-300">Arsip Vital</p>
                  <p className="mt-1 text-xs text-purple-600/80 dark:text-purple-400/80">
                    Arsip ini terdaftar sebagai arsip vital. Persetujuan peminjaman memerlukan izin khusus (vital_archives.verify).
                  </p>
                </div>
              </div>
            )}

            {borrow.is_overdue && (
              <div className="border-error/20 bg-error/5 flex items-start gap-3 rounded-lg border p-4">
                <AlertTriangle className="text-error mt-0.5 size-5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-error">Melewati Batas Waktu</p>
                  <p className="text-muted-foreground mt-1 text-xs">
                    Arsip ini telah melewati batas waktu pengembalian. Segera hubungi peminjam untuk pengembalian.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmAction !== null}
        onClose={() => { setConfirmAction(null); setActionNote(''); }}
        onConfirm={() => handleAction(confirmAction?.action ?? '')}
        title={confirmAction?.label ?? ''}
        message={confirmAction?.message ?? ''}
        confirmLabel="Ya, lanjutkan"
        cancelLabel="Batal"
      >
        {(confirmAction?.action === 'approve') && (
          <div className="space-y-1.5">
            <label className="text-muted-foreground text-xs font-medium">Catatan Persetujuan</label>
            <textarea
              value={actionNote}
              onChange={(e) => setActionNote(e.target.value)}
              className="border-input focus:ring-ring w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
              rows={3}
              placeholder="Tulis catatan persetujuan (opsional)..."
              autoFocus
            />
          </div>
        )}
      </ConfirmDialog>

      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowRejectModal(false)} />
          <div className="border-border relative mx-4 w-full max-w-md rounded-2xl border bg-white p-6 shadow-2xl dark:bg-gray-900">
            <div className="mb-4 flex items-center gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-red-100 dark:bg-red-900/30">
                <AlertTriangle className="size-6 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="text-base font-semibold">Tolak Peminjaman</h3>
                <p className="text-muted-foreground mt-0.5 text-sm">Tolak permintaan peminjaman ini. Berikan catatan untuk pengirim:</p>
              </div>
            </div>
            <div className="mb-4">
              <div className="space-y-1.5">
                <label className="text-muted-foreground text-xs font-medium">Catatan Penolakan</label>
                <textarea
                  value={rejectNoteText}
                  onChange={(e) => setRejectNoteText(e.target.value)}
                  className="border-input focus:ring-ring w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
                  rows={3}
                  placeholder="Tulis alasan penolakan..."
                  autoFocus
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowRejectModal(false)}
                className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  const data = rejectNoteText ? { catatan_persetujuan: rejectNoteText } : {};
                  router.post(`/admin/borrows/${borrow.id}/reject`, data);
                  setShowRejectModal(false);
                  setRejectNoteText('');
                }}
                className="bg-red-600 hover:bg-red-700 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-all active:scale-95"
              >
                Ya, tolak
              </button>
            </div>
          </div>
        </div>
      )}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowUploadModal(false)} />
          <div className="border-border relative mx-4 w-full max-w-md rounded-2xl border bg-white p-6 shadow-2xl dark:bg-gray-900">
            <div className="mb-4 flex items-center gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/30">
                <Upload className="size-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="text-base font-semibold">Upload Bukti Peminjaman</h3>
                <p className="text-muted-foreground mt-0.5 text-sm">
                  Upload scan surat peminjaman yang sudah ditandatangani
                </p>
              </div>
            </div>
            <div className="mb-4">
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                className="border-input focus:ring-ring w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:outline-none file:bg-primary/10 file:text-primary file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:px-3 file:py-1.5 file:text-xs file:font-medium hover:file:bg-primary/20"
              />
              {!uploadFile && (
                <p className="text-muted-foreground mt-1.5 text-xs">Pilih file PDF, JPG, PNG, atau DOC (maks. 5MB)</p>
              )}
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowUploadModal(false)}
                className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
              >
                Batal
              </button>
              <button
                disabled={!uploadFile}
                onClick={() => {
                  if (!uploadFile) return;
                  const formData = new FormData();
                  formData.append('bukti_peminjaman', uploadFile);
                  router.post(`/admin/borrows/${borrow.id}/upload-bukti`, formData);
                  setShowUploadModal(false);
                  setUploadFile(null);
                }}
                className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
              >
                <Upload className="size-4" />
                Upload
              </button>
            </div>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        title="Hapus Peminjaman"
        message={`Apakah Anda yakin ingin menghapus peminjaman ini? Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Ya, hapus"
        cancelLabel="Batal"
      />
    </AppLayout>
  );
}

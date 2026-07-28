import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Loader,
  Pencil,
  Plus,
  Search,
  Shield,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Peminjaman', href: '/admin/borrows' },
  { title: 'Peminjaman Arsip', href: '/admin/borrows' },
];

interface ArchiveRef {
  id: number;
  judul_arsip: string;
  nomor_arsip: string;
}

interface UserRef {
  name: string;
  unit?: string;
}

interface Borrow {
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
  nama_peminjam: string | null;
  nip_peminjam: string | null;
  unit_peminjam: string | null;
  telepon_peminjam: string | null;
  created_at: string;
  archive: ArchiveRef | null;
  peminjam: UserRef | null;
  penyetuju: UserRef | null;
}

interface PaginatedData {
  data: Borrow[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}

interface Filters {
  status?: string;
  search?: string;
  date_from?: string;
  date_to?: string;
}

interface Stats {
  menunggu: number;
  dipinjam: number;
  terlambat: number;
  dikembalikan_hari_ini: number;
}

const STATUS_OPTIONS = [
  { value: '', label: 'Semua Status' },
  { value: 'requested', label: 'Menunggu' },
  { value: 'approved', label: 'Disetujui' },
  { value: 'borrowed', label: 'Dipinjam' },
  { value: 'overdue', label: 'Terlambat' },
  { value: 'returned', label: 'Dikembalikan' },
  { value: 'rejected', label: 'Ditolak' },
];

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

export default function BorrowsIndex({
  borrows,
  stats,
  overdue_count = 0,
  filters = {},
}: {
  borrows: PaginatedData;
  stats: Stats;
  overdue_count?: number;
  filters?: Filters;
}) {
  const { props } = usePage();
  const flash = props.flash as Record<string, string> | undefined;
  const permissions = ((props.auth as { permissions?: string[] } | undefined)?.permissions) ?? [];
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; label: string } | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<{ id: number; label: string } | null>(null);
  const [rejectNote, setRejectNote] = useState('');

  const canApprove = permissions.includes('borrows.approve');
  const canReturn = permissions.includes('borrows.return');
  const canRequest = permissions.includes('borrows.request');
  const canDelete = permissions.includes('borrows.delete');

  function applyFilter(key: string, value: string) {
    router.get(
      '/admin/borrows',
      { ...filters, [key]: value || undefined, page: 1 },
      { preserveState: true, replace: true },
    );
  }

  function handleApprove(id: number) {
    router.post(`/admin/borrows/${id}/approve`);
  }

  function handleReject(id: number, label: string) {
    setRejectTarget({ id, label });
    setRejectNote('');
  }

  function confirmReject() {
    if (!rejectTarget) return;
    const data = rejectNote ? { catatan_persetujuan: rejectNote } : {};
    router.post(`/admin/borrows/${rejectTarget.id}/reject`, data);
    setRejectTarget(null);
    setRejectNote('');
  }

  function handleReturn(id: number) {
    router.post(`/admin/borrows/${id}/return`);
  }

  function handleDelete(id: number) {
    router.delete(`/admin/borrows/${id}`);
    setDeleteTarget(null);
  }

  function handleSelectAll(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.checked) {
      setSelectedIds(borrows.data.map((b) => b.id));
    } else {
      setSelectedIds([]);
    }
  }

  function handleSelect(id: number) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  }

  function handleBulkApprove() {
    if (selectedIds.length === 0) return;
    setBulkLoading(true);
    router.post(
      '/admin/borrows/bulk/approve',
      { ids: selectedIds },
      {
        onFinish: () => {
          setSelectedIds([]);
          setBulkLoading(false);
        },
      },
    );
  }

  function handleBulkReject() {
    if (selectedIds.length === 0) return;
    setBulkLoading(true);
    router.post(
      '/admin/borrows/bulk/reject',
      { ids: selectedIds },
      {
        onFinish: () => {
          setSelectedIds([]);
          setBulkLoading(false);
        },
      },
    );
  }

  const statCards = [
    {
      label: 'Menunggu',
      value: stats.menunggu,
      icon: Clock,
      text: 'text-warning',
      bg: 'from-warning/20 to-warning/5',
    },
    {
      label: 'Dipinjam',
      value: stats.dipinjam,
      icon: BookOpen,
      text: 'text-primary',
      bg: 'from-primary/20 to-primary/5',
    },
    {
      label: 'Terlambat',
      value: stats.terlambat,
      icon: AlertTriangle,
      text: 'text-error',
      bg: 'from-error/20 to-error/5',
    },
    {
      label: 'Dikembalikan Hari Ini',
      value: stats.dikembalikan_hari_ini,
      icon: CheckCircle2,
      text: 'text-success',
      bg: 'from-success/20 to-success/5',
    },
  ];

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Peminjaman Arsip" />
      <div className="flex flex-col gap-6">
        <CardBox>
          <div className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="from-primary/20 to-primary/5 flex size-14 items-center justify-center rounded-xl bg-gradient-to-br">
                  <BookOpen className="text-primary size-7" />
                </span>
                <div>
                  <h1 className="card-title text-xl">Peminjaman Arsip</h1>
                  <p className="text-muted-foreground mt-0.5 text-xs">Kelola peminjaman dan pengembalian arsip dinamis</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href="/admin/borrows/export/pdf"
                  target="_blank"
                  className="hover:bg-muted inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors"
                >
                  <Download className="size-4" />
                  Export PDF
                </a>
                {canRequest && (
                  <Link
                    href="/admin/borrows/create"
                    className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all"
                  >
                    <Plus className="size-4" />
                    Tambah Peminjaman
                  </Link>
                )}
              </div>
            </div>
          </div>
        </CardBox>

        <FlashMessages success={flash?.success} error={flash?.error} />

        {overdue_count > 0 && (
          <div className="border-error/20 bg-error/5 flex items-center gap-3 rounded-lg border p-4">
            <AlertTriangle className="text-error size-5 shrink-0" />
            <div className="text-sm">
              <span className="font-semibold text-error">{overdue_count}</span>{' '}
              <span className="text-muted-foreground">
                peminjaman melewati batas waktu pengembalian. Segera lakukan tindakan.
              </span>
            </div>
            <Link
              href="/admin/borrows?status=borrowed"
              className="ml-auto text-sm font-medium text-error underline underline-offset-2 hover:no-underline"
            >
              Lihat Semua
            </Link>
          </div>
        )}

        <div className="grid gap-[30px] sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="border-ld/60 bg-card group relative w-full cursor-default overflow-hidden rounded-lg border p-[30px] shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className={`absolute -top-6 -right-6 size-20 rounded-full bg-gradient-to-br opacity-30 transition-opacity group-hover:opacity-50 ${card.bg}`} />
                <div className="relative z-10 flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{card.label}</p>
                    <p className={`mt-1 text-2xl font-bold tracking-tight ${card.text}`}>{card.value}</p>
                  </div>
                  <span className={`flex size-12 items-center justify-center rounded-lg bg-gradient-to-br ${card.bg}`}>
                    <Icon className={`size-6 ${card.text}`} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <CardBox>
          <div className="p-6">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <div className="relative max-w-sm min-w-[200px] flex-1">
                <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari judul arsip / nomor / peminjam..."
                  defaultValue={filters?.search ?? ''}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') applyFilter('search', (e.target as HTMLInputElement).value);
                  }}
                  className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-lg border py-2 pr-3 pl-9 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                />
              </div>
              <select
                value={filters?.status ?? ''}
                onChange={(e) => applyFilter('status', e.target.value)}
                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-40 rounded-lg border px-3 py-2 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={filters?.date_from ?? ''}
                onChange={(e) => applyFilter('date_from', e.target.value)}
                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-40 rounded-lg border px-3 py-2 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
              />
              <input
                type="date"
                value={filters?.date_to ?? ''}
                onChange={(e) => applyFilter('date_to', e.target.value)}
                className="border-input bg-background ring-offset-background focus-visible:ring-ring flex h-10 w-40 rounded-lg border px-3 py-2 text-base transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
              />
            </div>

            {canApprove && selectedIds.length > 0 && (
              <div className="mb-4 flex items-center gap-3 rounded-lg border border-info/20 bg-info/5 p-3">
                <span className="text-sm font-medium">
                  {selectedIds.length} item dipilih
                </span>
                <button
                  onClick={handleBulkApprove}
                  disabled={bulkLoading}
                  className="bg-success text-success-foreground hover:bg-success/90 inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all disabled:opacity-50"
                >
                  {bulkLoading ? <Loader className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
                  Setujui Semua
                </button>
                <button
                  onClick={handleBulkReject}
                  disabled={bulkLoading}
                  className="bg-error text-error-foreground hover:bg-error/90 inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all disabled:opacity-50"
                >
                  {bulkLoading ? <Loader className="size-3.5 animate-spin" /> : <X className="size-3.5" />}
                  Tolak Semua
                </button>
              </div>
            )}

            {borrows.data.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-ld border-b">
                      {canApprove && (
                        <th className="w-10 px-4 py-3.5">
                          <input
                            type="checkbox"
                            checked={selectedIds.length === borrows.data.length && borrows.data.length > 0}
                            onChange={handleSelectAll}
                            className="border-input rounded size-4"
                          />
                        </th>
                      )}
                      <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Peminjam</th>
                      <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Arsip</th>
                      <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Tgl Pinjam</th>
                      <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Batas Waktu</th>
                      <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Tgl Kembali</th>
                      <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Durasi</th>
                      <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Status</th>
                      <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-ld divide-y">
                    {borrows.data.map((b) => (
                      <tr key={b.id} className={`hover:bg-muted/20 transition-colors ${b.is_overdue ? 'bg-error/[0.02]' : ''}`}>
                        {canApprove && (
                          <td className="px-4 py-3.5">
                            <input
                              type="checkbox"
                              checked={selectedIds.includes(b.id)}
                              onChange={() => handleSelect(b.id)}
                              className="border-input rounded size-4"
                            />
                          </td>
                        )}
                        <td className="px-6 py-3.5">
                          <div className="font-medium">{b.nama_peminjam ?? b.peminjam?.name ?? '-'}</div>
                          {(b.unit_peminjam ?? b.peminjam?.unit) && (
                            <div className="text-muted-foreground text-[10px]">{b.unit_peminjam ?? b.peminjam?.unit}</div>
                          )}
                        </td>
                        <td className="px-6 py-3.5">
                          <Link
                            href={`/admin/borrows/${b.id}`}
                            className="hover:text-primary font-medium transition-colors"
                          >
                            {b.archive?.judul_arsip ?? '-'}
                          </Link>
                          {b.is_vital_archive && (
                            <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-semibold text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                              <Shield className="size-3" />
                              Vital
                            </span>
                          )}
                          {b.archive?.nomor_arsip && (
                            <code className="bg-muted/50 text-muted-foreground ml-2 rounded px-1.5 py-0.5 font-mono text-[10px]">
                              {b.archive.nomor_arsip}
                            </code>
                          )}
                        </td>
                        <td className="text-muted-foreground px-6 py-3.5">{b.tanggal_pinjam ?? '-'}</td>
                        <td className="px-6 py-3.5">
                          <span className={`inline-flex items-center gap-1 ${b.is_overdue ? 'text-error font-medium' : 'text-muted-foreground'}`}>
                            {b.is_overdue && <AlertTriangle className="size-3.5" />}
                            {b.batas_waktu ?? '-'}
                          </span>
                        </td>
                        <td className="px-6 py-3.5">
                          <span className={`inline-flex items-center gap-1 ${b.is_terlambat_kembali ? 'text-error font-medium' : 'text-muted-foreground'}`}>
                            {b.is_terlambat_kembali && <AlertTriangle className="size-3.5" />}
                            {b.tanggal_kembali ?? '-'}
                          </span>
                        </td>
                        <td className="text-muted-foreground px-6 py-3.5">
                          {b.durasi !== null ? `${b.durasi} hari` : '-'}
                        </td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass(b.status, b.is_overdue)}`}
                          >
                            {b.is_overdue && <AlertTriangle className="size-3" />}
                            {b.status_label}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <TooltipProvider>
                            <div className="inline-flex items-center gap-1">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Link
                                    href={`/admin/borrows/${b.id}`}
                                    className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium text-info transition-colors"
                                  >
                                    <Eye className="size-4" />
                                  </Link>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Lihat Detail</p>
                                </TooltipContent>
                              </Tooltip>
                              {b.status === 'requested' && canApprove && (
                                <>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <button
                                        onClick={() => handleApprove(b.id)}
                                        className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium text-green-600 transition-colors"
                                      >
                                        <Check className="size-4" />
                                      </button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>Setujui</p>
                                    </TooltipContent>
                                  </Tooltip>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <button
                                        onClick={() => handleReject(b.id, b.archive?.judul_arsip ?? `#${b.id}`)}
                                        className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium text-red-600 transition-colors"
                                      >
                                        <X className="size-4" />
                                      </button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p>Tolak</p>
                                    </TooltipContent>
                                  </Tooltip>
                                </>
                              )}
                              {b.status === 'borrowed' && canReturn && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <button
                                      onClick={() => handleReturn(b.id)}
                                      className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium text-blue-600 transition-colors"
                                    >
                                      <Undo2 className="size-4" />
                                    </button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Kembalikan</p>
                                  </TooltipContent>
                                </Tooltip>
                              )}
                              {b.status === 'approved' && canReturn && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <button
                                      onClick={() => router.post(`/admin/borrows/${b.id}/take`)}
                                      className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium text-blue-600 transition-colors"
                                    >
                                      <CheckCircle2 className="size-4" />
                                    </button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Ambil Arsip</p>
                                  </TooltipContent>
                                </Tooltip>
                              )}
                              {(b.status === 'requested' || canApprove) && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Link
                                      href={`/admin/borrows/${b.id}/edit`}
                                      className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium transition-colors"
                                    >
                                      <Pencil className="size-4" />
                                    </Link>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Edit</p>
                                  </TooltipContent>
                                </Tooltip>
                              )}
                              {(b.status === 'requested' || canDelete) && (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <button
                                      onClick={() => setDeleteTarget({ id: b.id, label: b.archive?.judul_arsip ?? `#${b.id}` })}
                                      className="hover:bg-lightprimary rounded-md p-2 text-xs font-medium text-red-600 transition-colors"
                                    >
                                      <Trash2 className="size-4" />
                                    </button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>Hapus</p>
                                  </TooltipContent>
                                </Tooltip>
                              )}
                            </div>
                          </TooltipProvider>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title="Belum ada peminjaman" description="Belum ada peminjaman arsip yang tercatat." />
            )}
          </div>
        </CardBox>

        {borrows.last_page > 1 && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Menampilkan {borrows.from}-{borrows.to} dari {borrows.total}
            </span>
            <div className="flex gap-2">
              {Array.from({ length: borrows.last_page }, (_, i) => i + 1).map((page) => {
                const params = new URLSearchParams();
                params.set('page', String(page));
                if (filters?.search) params.set('search', filters.search);
                if (filters?.status) params.set('status', filters.status);
                if (filters?.date_from) params.set('date_from', filters.date_from);
                if (filters?.date_to) params.set('date_to', filters.date_to);
                return (
                  <Link
                    key={page}
                    href={`/admin/borrows?${params.toString()}`}
                    className={`active:bg-primary inline-flex h-8 w-8 items-center justify-center rounded-md text-sm ${
                      page === borrows.current_page ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                    }`}
                  >
                    {page}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget.id)}
        title="Batalkan Peminjaman"
        message={`Apakah Anda yakin ingin membatalkan peminjaman "${deleteTarget?.label}"?`}
        confirmLabel="Ya, batalkan"
        cancelLabel="Batal"
      />

      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => { setRejectTarget(null); setRejectNote(''); }} />
          <div className="border-border relative mx-4 w-full max-w-md rounded-2xl border bg-white p-6 shadow-2xl dark:bg-gray-900">
            <div className="mb-4 flex items-center gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-red-100 dark:bg-red-900/30">
                <AlertTriangle className="size-6 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="text-base font-semibold">Tolak Peminjaman</h3>
                <p className="text-muted-foreground mt-0.5 text-sm">
                  Tolak peminjaman "{rejectTarget.label}". Berikan catatan untuk pengirim:
                </p>
              </div>
            </div>
            <div className="mb-4">
              <div className="space-y-1.5">
                <label className="text-muted-foreground text-xs font-medium">Catatan Penolakan</label>
                <textarea
                  value={rejectNote}
                  onChange={(e) => setRejectNote(e.target.value)}
                  className="border-input focus:ring-ring w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
                  rows={3}
                  placeholder="Tulis alasan penolakan..."
                  autoFocus
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => { setRejectTarget(null); setRejectNote(''); }}
                className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
              >
                Batal
              </button>
              <button
                onClick={confirmReject}
                className="bg-red-600 hover:bg-red-700 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-all active:scale-95"
              >
                Ya, tolak
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

import ConfirmDialog from '@/components/confirm-dialog';
import EmptyState from '@/components/empty-state';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Eye, Plus } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Surat Menyurat', href: '/admin/dispositions' },
    { title: 'Disposisi', href: '/admin/dispositions' },
];

interface IncomingLetter {
    perihal: string;
}

interface User {
    name: string;
}

interface Unit {
    nama_unit: string;
}

interface Disposition {
    id: number;
    status: string;
    created_at: string;
    incomingLetter: IncomingLetter | null;
    dariUser: User | null;
    kepadaUnit: Unit | null;
}

interface PaginatedData {
    data: Disposition[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

export default function DispositionsIndex({ dispositions }: { dispositions: PaginatedData }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmAction, setConfirmAction] = useState<(() => void) | null>(null);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Disposisi" />
            <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="card-title">Disposisi</h1>
                        <p className="text-muted-foreground mt-1 text-xs">Kelola disposisi surat masuk</p>
                    </div>
                    <Link
                        href="/admin/dispositions/create"
                        className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium"
                    >
                        <Plus className="size-4" />
                        Tambah Disposisi
                    </Link>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <CardBox>
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-ld border-b">
                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Perihal Surat</th>
                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Dari</th>
                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Kepada Unit</th>
                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Status</th>
                                <th className="text-muted-foreground px-6 py-3.5 text-xs font-semibold tracking-wider uppercase">Tanggal</th>
                                <th className="text-muted-foreground px-6 py-3.5 text-right text-xs font-semibold tracking-wider uppercase">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-ld divide-y">
                            {dispositions.data.map((d) => (
                                <tr key={d.id} className="hover:bg-muted/20 transition-colors">
                                    <td className="px-6 py-3.5">{d.incomingLetter?.perihal ?? '-'}</td>
                                    <td className="px-6 py-3.5">{d.dariUser?.name ?? '-'}</td>
                                    <td className="text-muted-foreground px-6 py-3.5">{d.kepadaUnit?.nama_unit ?? '-'}</td>
                                    <td className="px-6 py-3.5">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                d.status === 'selesai'
                                                    ? 'bg-lightsuccess text-success-emphasis'
                                                    : d.status === 'dibatalkan'
                                                      ? 'bg-lighterror text-error-emphasis'
                                                      : 'bg-lightwarning text-warning-emphasis'
                                            }`}
                                        >
                                            {d.status}
                                        </span>
                                    </td>
                                    <td className="text-muted-foreground px-6 py-3.5">{d.created_at?.split(' ')[0]}</td>
                                    <td className="px-6 py-3.5 text-right">
                                        <div className="inline-flex items-center gap-1">
                                            <Link
                                                href={`/admin/dispositions/${d.id}`}
                                                className="hover:bg-lightprimary text-primary inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs transition-colors"
                                            >
                                                <Eye className="size-3" />
                                                Detail
                                            </Link>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {dispositions.data.length === 0 && (
                                <tr>
                                    <td colSpan={6}>
                                        <EmptyState title="Belum ada disposisi" description="Belum ada disposisi surat masuk yang dibuat." />
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </CardBox>

                {dispositions.last_page > 1 && (
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                            Menampilkan {dispositions.from}-{dispositions.to} dari {dispositions.total}
                        </span>
                        <div className="flex gap-2">
                            {Array.from({ length: dispositions.last_page }, (_, i) => i + 1).map((page) => (
                                <Link
                                    key={page}
                                    href={`/admin/dispositions?page=${page}`}
                                    className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm ${
                                        page === dispositions.current_page
                                            ? 'bg-primary text-primary-foreground'
                                            : 'hover:bg-lightprimary hover:text-primary'
                                    }`}
                                >
                                    {page}
                                </Link>
                            ))}
                        </div>
                    </div>
                )}

                <ConfirmDialog
                    open={confirmOpen}
                    onClose={() => setConfirmOpen(false)}
                    onConfirm={() => {
                        if (confirmAction) confirmAction();
                        setConfirmOpen(false);
                    }}
                    title="Konfirmasi"
                    message="Apakah Anda yakin ingin melanjutkan?"
                />
            </div>
        </AppLayout>
    );
}

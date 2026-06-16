import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Icon } from '@iconify/react';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '/admin/tags' },
    { title: 'Tag Arsip', href: '/admin/tags' },
    { title: 'Edit', href: '' },
];

interface ArchiveTag {
    id: number;
    nama_tag: string;
}

export default function TagsEdit({ archiveTag }: { archiveTag: ArchiveTag }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const { data, setData, put, processing, errors } = useForm({
        nama_tag: archiveTag.nama_tag,
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        put(`/admin/tags/${archiveTag.id}`);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Edit Tag" />
            <div className="flex flex-col gap-6">
                <CardBox>
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <Link href="/admin/tags" className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
                                <Icon icon="solar:arrow-left-linear" className="size-4" />
                                Kembali
                            </Link>
                            <span className="flex items-center justify-center size-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary">
                                <Icon icon="solar:tag-linear" className="size-7" />
                            </span>
                            <div>
                                <h1 className="card-title text-xl">Edit Tag</h1>
                                <p className="text-muted-foreground text-xs mt-0.5">{archiveTag.nama_tag}</p>
                            </div>
                        </div>
                    </div>
                </CardBox>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <div>
                    <form onSubmit={submit}>
                        <CardBox>
                            <div className="p-6 border-b border-ld">
                                <div className="flex items-center gap-3">
                                    <span className="flex items-center justify-center size-10 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5">
                                        <Icon icon="solar:tag-linear" className="size-5 text-primary" />
                                    </span>
                                    <div>
                                        <h2 className="font-semibold">Informasi Tag</h2>
                                        <p className="text-muted-foreground text-xs">Edit tag arsip</p>
                                    </div>
                                </div>
                            </div>
                            <div className="p-6 space-y-5">
                                <div className="space-y-2">
                                    <label htmlFor="nama_tag" className="text-sm font-medium">Nama Tag</label>
                                    <input
                                        id="nama_tag"
                                        type="text"
                                        value={data.nama_tag}
                                        onChange={e => setData('nama_tag', e.target.value)}
                                        className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-offset-2 flex h-10 w-full rounded-lg border px-3 py-2 text-sm focus-visible:outline-none"
                                        placeholder="Masukkan nama tag"
                                    />
                                    {errors.nama_tag && <p className="flex items-center gap-1 text-xs text-red-500"><Icon icon="solar:close-circle-linear" className="size-3" />{errors.nama_tag}</p>}
                                </div>
                            </div>
                            <div className="px-6 py-4 border-t border-ld flex items-center gap-3">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90 transition-all active:scale-95 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50"
                                >
                                    <Icon icon="solar:save-linear" className="size-4" />
                                    {processing ? 'Menyimpan...' : 'Perbarui'}
                                </button>
                                <Link
                                    href="/admin/tags"
                                    className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                                >
                                    Batal
                                </Link>
                            </div>
                        </CardBox>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}

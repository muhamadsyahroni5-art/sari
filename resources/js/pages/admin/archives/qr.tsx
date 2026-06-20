import FlashMessages from '@/components/flash-messages';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { Download, Printer } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Arsip', href: '/admin/archives' },
    { title: 'Daftar Arsip', href: '/admin/archives' },
    { title: 'QR Code', href: '' },
];

interface Archive {
    id: number;
    nomor_arsip: string;
    judul_arsip: string;
}

export default function ArchivesQr({ archive, qr_svg }: { archive: Archive; qr_svg: string }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;

    function handlePrint() {
        window.print();
    }

    function handleDownload() {
        const blob = new Blob([qr_svg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `qr-${archive.nomor_arsip}.svg`;
        a.click();
        URL.revokeObjectURL(url);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="QR Code Arsip" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="no-print flex items-center justify-between">
                    <h1 className="text-xl font-bold">QR Code Arsip</h1>
                    <div className="flex gap-2">
                        <button
                            onClick={handleDownload}
                            className="hover:bg-muted inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors"
                        >
                            <Download className="size-4" />
                            Download
                        </button>
                        <button
                            onClick={handlePrint}
                            className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                        >
                            <Printer className="size-4" />
                            Cetak
                        </button>
                    </div>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                <style>{`@media print { .no-print { display: none !important; } }`}</style>

                <div className="mx-auto flex w-full max-w-md flex-col items-center rounded-xl border p-8">
                    <div className="mb-6 text-center">
                        <h2 className="text-lg font-bold">{archive.judul_arsip}</h2>
                        <p className="text-muted-foreground text-sm">{archive.nomor_arsip}</p>
                    </div>

                    <div className="mb-4 max-w-[280px]" dangerouslySetInnerHTML={{ __html: qr_svg }} />

                    <p className="text-muted-foreground text-center text-xs">Scan dengan Google Camera untuk buka langsung, atau gunakan aplikasi QR scanner</p>
                </div>
            </div>
        </AppLayout>
    );
}

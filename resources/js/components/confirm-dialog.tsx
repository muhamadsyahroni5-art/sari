import { AlertTriangle, X } from 'lucide-react';
import { type ReactNode, useEffect, useRef } from 'react';

interface ConfirmDialogProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title?: string;
    message?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: 'danger' | 'warning';
    processing?: boolean;
    children?: ReactNode;
}

export default function ConfirmDialog({
    open,
    onClose,
    onConfirm,
    title = 'Konfirmasi',
    message = 'Apakah Anda yakin ingin melanjutkan?',
    confirmLabel = 'Ya, lanjutkan',
    cancelLabel = 'Batal',
    variant = 'danger',
    processing = false,
    children,
}: ConfirmDialogProps) {
    const dialogRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        function handleKey(e: KeyboardEvent) {
            if (e.key === 'Escape') onClose();
        }
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [open, onClose]);

    useEffect(() => {
        if (open) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [open]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
            <div ref={dialogRef} className="border-border relative mx-4 w-full max-w-md rounded-2xl border bg-white p-6 shadow-2xl dark:bg-gray-900">
                <button
                    onClick={onClose}
                    className="text-muted-foreground hover:bg-muted hover:text-foreground absolute top-4 right-4 rounded-lg p-1 transition-colors"
                >
                    <X className="size-4" />
                </button>

                <div className="mb-4 flex items-center gap-4">
                    <div
                        className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${
                            variant === 'danger' ? 'bg-red-100 dark:bg-red-900/30' : 'bg-yellow-100 dark:bg-yellow-900/30'
                        }`}
                    >
                        <AlertTriangle
                            className={`size-6 ${variant === 'danger' ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400'}`}
                        />
                    </div>
                    <div>
                        <h3 className="text-base font-semibold">{title}</h3>
                        <p className="text-muted-foreground mt-0.5 text-sm">{message}</p>
                    </div>
                </div>

                {children && <div className="mb-4">{children}</div>}

                <div className="flex items-center justify-end gap-3">
                    <button
                        onClick={onClose}
                        disabled={processing}
                        className="hover:bg-muted inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={processing}
                        className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-all active:scale-95 ${
                            variant === 'danger' ? 'bg-red-600 hover:bg-red-700' : 'bg-yellow-600 hover:bg-yellow-700'
                        } disabled:opacity-50 disabled:active:scale-100`}
                    >
                        {processing ? 'Memproses...' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

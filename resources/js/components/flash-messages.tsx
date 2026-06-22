import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';

interface FlashMessagesProps {
    success?: string | null;
    error?: string | null;
}

export default function FlashMessages({ success: successProp, error: errorProp }: FlashMessagesProps) {
    const flash = usePage().props.flash as Record<string, string> | undefined;
    const success = successProp ?? flash?.success ?? null;
    const error = errorProp ?? flash?.error ?? null;
    const [visible, setVisible] = useState(true);
    const show = (success || error) && visible;

    useEffect(() => {
        setVisible(true);
        if (!success && !error) return;
        const timer = setTimeout(() => setVisible(false), 5000);
        return () => clearTimeout(timer);
    }, [success, error]);

    if (!show) return null;

    return (
        <div className="space-y-2" style={{ animation: 'fadeIn 0.3s ease-in' }}>
            {success && (
                <div className="relative flex items-center gap-3 border-l-4 border-green-500 bg-green-50/90 px-4 py-3 text-sm text-green-700 backdrop-blur-sm dark:bg-green-950/60 dark:text-green-300">
                    <span className="flex size-2 shrink-0 rounded-full bg-green-500" />
                    <span className="flex-1">{success}</span>
                    <button
                        onClick={() => setVisible(false)}
                        className="shrink-0 rounded p-0.5 transition-colors hover:bg-green-200/50 dark:hover:bg-green-800/50"
                    >
                        <X className="size-3.5" />
                    </button>
                </div>
            )}
            {error && (
                <div className="relative flex items-center gap-3 border-l-4 border-red-500 bg-red-50/90 px-4 py-3 text-sm text-red-700 backdrop-blur-sm dark:bg-red-950/60 dark:text-red-300">
                    <span className="flex size-2 shrink-0 rounded-full bg-red-500" />
                    <span className="flex-1">{error}</span>
                    <button
                        onClick={() => setVisible(false)}
                        className="shrink-0 rounded p-0.5 transition-colors hover:bg-red-200/50 dark:hover:bg-red-800/50"
                    >
                        <X className="size-3.5" />
                    </button>
                </div>
            )}
        </div>
    );
}

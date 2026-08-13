import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const tz = 'Asia/Jakarta';

export function formatDate(date: string | null | undefined): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('id-ID', { timeZone: tz });
}

export function formatDateTime(date: string | null | undefined): string {
    if (!date) return '-';
    return new Date(date).toLocaleString('id-ID', { timeZone: tz, hour12: false });
}

export function formatTime(date: string | null | undefined): string {
    if (!date) return '-';
    return new Date(date).toLocaleTimeString('id-ID', { timeZone: tz, hour12: false });
}

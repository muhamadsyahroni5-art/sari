import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
    permissions?: string[];
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
    perm?: string;
    perms?: string[];
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    nip?: string;
    pangkat?: string;
    telepon?: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    kode_unit?: string;
    position_id?: number;
    is_active?: boolean;
    roles?: { id: number; name: string; pivot?: Record<string, unknown> }[];
    unit?: { kode_unit: string; nama_unit: string };
    [key: string]: unknown;
}

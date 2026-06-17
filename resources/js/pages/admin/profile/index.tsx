import { useRef, useState } from 'react';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { Briefcase, Camera, Eye, EyeOff, KeyRound, Save, Trash2, User } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Administrasi', href: '/admin/profile' },
    { title: 'My Profile', href: '/admin/profile' },
];

export default function ProfileIndex() {
    const { auth, flash: flashProp, positions } = usePage<SharedData & { positions: Array<{ id: number; nama_jabatan: string }> }>().props;
    const flash = flashProp as Record<string, string> | undefined;
    const user = auth.user as Record<string, unknown>;
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [photoUploading, setPhotoUploading] = useState(false);

    const [profile, setProfile] = useState({
        name: user.name as string,
        email: user.email as string,
        nip: (user.nip as string) ?? '',
        pangkat: (user.pangkat as string) ?? '',
        telepon: (user.telepon as string) ?? '',
        position_id: user.position_id ? String(user.position_id) : '',
    });
    const [profileSaving, setProfileSaving] = useState(false);

    const [password, setPassword] = useState({
        current_password: '',
        password: '',
        password_confirmation: '',
    });
    const [passwordSaving, setPasswordSaving] = useState(false);
    const [showPassword, setShowPassword] = useState<Record<string, boolean>>({});

    const photoUrl = user.photo_url as string | undefined;
    const displayPhoto = photoPreview || photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name as string)}&background=random&size=120`;

    function handlePhotoClick() {
        fileInputRef.current?.click();
    }

    function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (ev) => setPhotoPreview(ev.target?.result as string);
        reader.readAsDataURL(file);

        const formData = new FormData();
        formData.append('photo', file);

        setPhotoUploading(true);
        router.post(route('admin.profile.photo'), formData, {
            preserveState: true,
            preserveScroll: true,
            onFinish: () => {
                setPhotoUploading(false);
                setPhotoPreview(null);
            },
        });
    }

    function deletePhoto() {
        if (!confirm('Hapus foto profil?')) return;
        router.delete(route('admin.profile.photo.destroy'), {
            preserveState: true,
            preserveScroll: true,
        });
    }

    function saveProfile() {
        setProfileSaving(true);
        router.post(route('admin.profile.update'), profile, {
            preserveState: true,
            preserveScroll: true,
            onFinish: () => setProfileSaving(false),
        });
    }

    function savePassword() {
        setPasswordSaving(true);
        router.post(route('admin.profile.password'), password, {
            preserveState: true,
            preserveScroll: true,
            onFinish: () => setPasswordSaving(false),
            onSuccess: () => setPassword({ current_password: '', password: '', password_confirmation: '' }),
        });
    }

    const profileChanged = user.name !== profile.name || user.email !== profile.email
        || user.nip !== profile.nip
        || user.pangkat !== profile.pangkat
        || user.telepon !== profile.telepon
        || String(user.position_id ?? '') !== profile.position_id;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="My Profile" />
            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="card-title">My Profile</h1>
                    <p className="text-muted-foreground mt-1 text-xs">Kelola informasi akun dan password</p>
                </div>

                <FlashMessages success={flash?.success as string | undefined} error={flash?.error as string | undefined} />

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <CardBox className="lg:col-span-1">
                        <div className="flex flex-col items-center p-6 text-center">
                            <div className="group relative mb-4">
                                <img
                                    src={displayPhoto}
                                    alt={user.name as string}
                                    className="h-28 w-28 rounded-full object-cover shadow-sm"
                                />
                                <button
                                    type="button"
                                    onClick={handlePhotoClick}
                                    disabled={photoUploading}
                                    className="bg-primary/80 hover:bg-primary absolute inset-0 flex items-center justify-center rounded-full opacity-0 transition-opacity group-hover:opacity-100"
                                >
                                    <Camera className="size-6 text-white" />
                                </button>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handlePhotoChange}
                                />
                            </div>
                            {photoUrl && (
                                <button
                                    type="button"
                                    onClick={deletePhoto}
                                    className="hover:bg-lighterror text-error -mt-2 mb-2 inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs transition-colors"
                                >
                                    <Trash2 className="size-3" />
                                    Hapus Foto
                                </button>
                            )}
                            {photoUploading && <p className="text-muted-foreground mb-2 text-xs">Mengunggah...</p>}
                            <h3 className="text-lg font-semibold">{user.name as string}</h3>
                            <p className="text-muted-foreground text-sm">{user.email as string}</p>
                            {user.nip && <p className="text-muted-foreground mt-1 text-xs">NIP: {user.nip as string}</p>}
                            <div className="mt-4 flex flex-wrap gap-2">
                                {(user.roles as Array<{ id: number; name: string }>)?.map((role) => (
                                    <span
                                        key={role.id}
                                        className="bg-lightprimary text-primary inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
                                    >
                                        {role.name}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </CardBox>

                    <div className="flex flex-col gap-6 lg:col-span-2">
                        <CardBox title="Informasi Profil" subtitle="Perbarui data diri Anda">
                            <div className="space-y-5 p-6">
                                <div className="space-y-1.5">
                                    <label className="text-foreground text-sm font-medium">Nama Lengkap</label>
                                    <div className="relative">
                                        <User className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
                                        <input
                                            type="text"
                                            value={profile.name}
                                            onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                                            className="border-input focus:border-primary w-full rounded-md border bg-transparent px-3 py-2.5 pr-3 pl-10 text-sm shadow-none outline-hidden ring-0 transition-colors"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <label className="text-foreground text-sm font-medium">Email</label>
                                        <div className="relative">
                                            <svg className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                            </svg>
                                            <input
                                                type="email"
                                                value={profile.email}
                                                onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                                                className="border-input focus:border-primary w-full rounded-md border bg-transparent px-3 py-2.5 pr-3 pl-10 text-sm shadow-none outline-hidden ring-0 transition-colors"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-foreground text-sm font-medium">NIP</label>
                                        <input
                                            type="text"
                                            value={profile.nip}
                                            onChange={(e) => setProfile((p) => ({ ...p, nip: e.target.value }))}
                                            className="border-input focus:border-primary w-full rounded-md border bg-transparent px-3 py-2.5 text-sm shadow-none outline-hidden ring-0 transition-colors"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                                    <div className="space-y-1.5">
                                        <label className="text-foreground text-sm font-medium">Pangkat</label>
                                        <input
                                            type="text"
                                            value={profile.pangkat}
                                            onChange={(e) => setProfile((p) => ({ ...p, pangkat: e.target.value }))}
                                            className="border-input focus:border-primary w-full rounded-md border bg-transparent px-3 py-2.5 text-sm shadow-none outline-hidden ring-0 transition-colors"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-foreground text-sm font-medium">Telepon</label>
                                        <input
                                            type="text"
                                            value={profile.telepon}
                                            onChange={(e) => setProfile((p) => ({ ...p, telepon: e.target.value }))}
                                            className="border-input focus:border-primary w-full rounded-md border bg-transparent px-3 py-2.5 text-sm shadow-none outline-hidden ring-0 transition-colors"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-foreground text-sm font-medium">Jabatan</label>
                                        <div className="relative">
                                            <Briefcase className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
                                            <select
                                                value={profile.position_id}
                                                onChange={(e) => setProfile((p) => ({ ...p, position_id: e.target.value }))}
                                                className="border-input focus:border-primary w-full appearance-none rounded-md border bg-transparent px-3 py-2.5 pr-3 pl-10 text-sm shadow-none outline-hidden ring-0 transition-colors"
                                            >
                                                <option value="">Pilih Jabatan</option>
                                                {positions?.map((p) => (
                                                    <option key={p.id} value={String(p.id)}>
                                                        {p.nama_jabatan}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end">
                                    <button
                                        type="button"
                                        onClick={saveProfile}
                                        disabled={!profileChanged || profileSaving}
                                        className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
                                    >
                                        <Save className="size-4" />
                                        {profileSaving ? 'Menyimpan...' : 'Simpan Profil'}
                                    </button>
                                </div>
                            </div>
                        </CardBox>

                        <CardBox title="Ubah Password" subtitle="Ganti password akun Anda">
                            <div className="space-y-5 p-6">
                                <div className="space-y-1.5">
                                    <label className="text-foreground text-sm font-medium">Password Saat Ini</label>
                                    <div className="relative">
                                        <KeyRound className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
                                        <input
                                            type={showPassword.current ? 'text' : 'password'}
                                            value={password.current_password}
                                            onChange={(e) => setPassword((p) => ({ ...p, current_password: e.target.value }))}
                                            className="border-input focus:border-primary w-full rounded-md border bg-transparent px-3 py-2.5 pr-10 pl-10 text-sm shadow-none outline-hidden ring-0 transition-colors"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((p) => ({ ...p, current: !p.current }))}
                                            className="text-muted-foreground hover:text-foreground absolute right-3 top-1/2 -translate-y-1/2"
                                        >
                                            {showPassword.current ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <label className="text-foreground text-sm font-medium">Password Baru</label>
                                        <div className="relative">
                                            <KeyRound className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
                                            <input
                                                type={showPassword.new ? 'text' : 'password'}
                                                value={password.password}
                                                onChange={(e) => setPassword((p) => ({ ...p, password: e.target.value }))}
                                                className="border-input focus:border-primary w-full rounded-md border bg-transparent px-3 py-2.5 pr-10 pl-10 text-sm shadow-none outline-hidden ring-0 transition-colors"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((p) => ({ ...p, new: !p.new }))}
                                                className="text-muted-foreground hover:text-foreground absolute right-3 top-1/2 -translate-y-1/2"
                                            >
                                                {showPassword.new ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-foreground text-sm font-medium">Konfirmasi Password</label>
                                        <div className="relative">
                                            <KeyRound className="text-muted-foreground absolute left-3 top-1/2 size-4 -translate-y-1/2" />
                                            <input
                                                type={showPassword.confirm ? 'text' : 'password'}
                                                value={password.password_confirmation}
                                                onChange={(e) => setPassword((p) => ({ ...p, password_confirmation: e.target.value }))}
                                                className="border-input focus:border-primary w-full rounded-md border bg-transparent px-3 py-2.5 pr-10 pl-10 text-sm shadow-none outline-hidden ring-0 transition-colors"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((p) => ({ ...p, confirm: !p.confirm }))}
                                                className="text-muted-foreground hover:text-foreground absolute right-3 top-1/2 -translate-y-1/2"
                                            >
                                                {showPassword.confirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end">
                                    <button
                                        type="button"
                                        onClick={savePassword}
                                        disabled={!password.current_password || !password.password || !password.password_confirmation || passwordSaving}
                                        className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
                                    >
                                        <KeyRound className="size-4" />
                                        {passwordSaving ? 'Menyimpan...' : 'Ubah Password'}
                                    </button>
                                </div>
                            </div>
                        </CardBox>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

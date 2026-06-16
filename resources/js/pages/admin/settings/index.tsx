import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Save, Settings } from 'lucide-react';
import { useState } from 'react';
import FlashMessages from '@/components/flash-messages';
import CardBox from '@/components/shared/CardBox';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Administrasi', href: '/admin/settings' },
    { title: 'Pengaturan', href: '/admin/settings' },
];

interface Setting {
    id: number;
    key: string;
    value: string;
    group: string;
    description: string | null;
}

export default function SettingsIndex({ settings }: { settings: Record<string, Setting[]> }) {
    const { props } = usePage();
    const flash = props.flash as Record<string, string> | undefined;
    const [editing, setEditing] = useState<Record<number, string>>({});
    const [saving, setSaving] = useState(false);
    const { processing } = useForm({});

    function edit(setting: Setting) {
        setEditing((prev) => ({ ...prev, [setting.id]: setting.value }));
    }

    function cancel(id: number) {
        setEditing((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
        });
    }

    function save(id: number) {
        const value = editing[id];
        if (value === undefined) return;
        router.put(`/admin/settings/${id}`, { value: editing[id] }, {
            onStart: () => setSaving(true),
            onFinish: () => setSaving(false),
            onSuccess: () => {
                setEditing((prev) => {
                    const next = { ...prev };
                    delete next[id];
                    return next;
                });
            },
        });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pengaturan" />
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                    <h1 className="card-title">Pengaturan</h1>
                    <p className="text-muted-foreground text-xs mt-1">Konfigurasi aplikasi</p>
                </div>

                <FlashMessages success={flash?.success} error={flash?.error} />

                {Object.keys(settings).length === 0 && (
                    <p className="text-muted-foreground text-sm">Belum ada pengaturan</p>
                )}

                {Object.entries(settings).map(([group, items]) => (
                    <CardBox key={group}>
                        <div className="border-b bg-muted/30 px-4 py-3">
                            <div className="flex items-center gap-2">
                                <Settings className="size-4 text-muted-foreground" />
                                <h2 className="text-sm font-semibold capitalize">{group}</h2>
                            </div>
                        </div>
                        <div className="divide-y">
                            {items.map((setting) => (
                                <div key={setting.id} className="flex items-center justify-between gap-4 px-4 py-3">
                                    <div className="flex-1">
                                        <p className="text-sm font-medium">{setting.key}</p>
                                        {setting.description && (
                                            <p className="text-muted-foreground text-xs">{setting.description}</p>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {editing[setting.id] !== undefined ? (
                                            <>
                                                <input
                                                    type="text"
                                                    value={editing[setting.id]}
                                                    onChange={(e) =>
                                                        setEditing((prev) => ({ ...prev, [setting.id]: e.target.value }))
                                                    }
                                                    className="rounded-md border border-input bg-transparent w-full text-sm px-3 py-2.5 focus:border-primary outline-hidden"
                                                />
                                                <button
                                                    onClick={() => save(setting.id)}
                                                    disabled={saving || processing}
                                                    className="bg-primary text-primary-foreground hover:bg-primary-emphasis inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium disabled:opacity-50"
                                                >
                                                    <Save className="size-3" />
                                                    Simpan
                                                </button>
                                                <button
                                                    onClick={() => cancel(setting.id)}
                                                    className="hover:bg-lightprimary rounded-md px-2 py-1 text-xs transition-all"
                                                >
                                                    Batal
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <span className="text-sm">{setting.value}</span>
                                                <button
                                                    onClick={() => edit(setting)}
                                                    className="hover:bg-lightprimary rounded-md px-2 py-1 text-xs transition-all"
                                                >
                                                    Ubah
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardBox>
                ))}
            </div>
        </AppLayout>
    );
}

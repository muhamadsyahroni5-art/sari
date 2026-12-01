import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle, Archive, Lock } from 'lucide-react';
import { FormEventHandler } from 'react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthSplitLayout from '@/layouts/auth/auth-split-layout';

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
    keycloakEnabled: boolean;
}

export default function Login({ status, canResetPassword, keycloakEnabled }: LoginProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthSplitLayout title="Masuk" description="Silakan masuk menggunakan akun Anda">
            <Head title="Masuk" />

            {status && <div className="mb-4 text-center text-sm font-medium text-green-600">{status}</div>}

            <form className="flex flex-col gap-5" onSubmit={submit}>
                <div className="grid gap-5">
                    <div className="grid gap-2">
                        <Label htmlFor="email">Email</Label>
                        <div className="relative">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                                <Archive className="text-muted-foreground size-4" />
                            </div>
                            <Input
                                id="email"
                                type="email"
                                required
                                autoFocus
                                tabIndex={1}
                                autoComplete="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="email@kemenag.go.id"
                                className="h-11 rounded-xl pl-10"
                            />
                        </div>
                        <InputError message={errors.email} />
                    </div>

                    <div className="grid gap-2">
                        <div className="flex items-center">
                            <Label htmlFor="password">Kata Sandi</Label>
                            {canResetPassword && (
                                <a
                                    href={route('password.request')}
                                    className="text-primary ml-auto text-sm hover:underline"
                                    tabIndex={5}
                                >
                                    Lupa kata sandi?
                                </a>
                            )}
                        </div>
                        <div className="relative">
                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                                <Lock className="text-muted-foreground size-4" />
                            </div>
                            <Input
                                id="password"
                                type="password"
                                required
                                tabIndex={2}
                                autoComplete="current-password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="Kata sandi"
                                className="h-11 rounded-xl pl-10"
                            />
                        </div>
                        <InputError message={errors.password} />
                    </div>

                    <div className="flex items-center space-x-3">
                        <Checkbox
                            id="remember"
                            name="remember"
                            tabIndex={3}
                            checked={data.remember}
                            onCheckedChange={(checked) => setData('remember', checked === true)}
                        />
                        <Label htmlFor="remember">Ingat saya</Label>
                    </div>

                    <Button type="submit" className="mt-2 h-11 w-full rounded-xl" tabIndex={4} disabled={processing}>
                        {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                        Masuk
                    </Button>

                    {keycloakEnabled && (
                        <>
                            <div className="relative text-center text-xs after:absolute after:inset-0 after:top-1/2 after:border-t">
                                <span className="bg-card text-muted-foreground relative px-2">atau</span>
                            </div>
                            <Button asChild type="button" variant="outline" className="h-11 w-full rounded-xl">
                                <a href={route('auth.keycloak.redirect')}>Masuk dengan Keycloak</a>
                            </Button>
                        </>
                    )}
                </div>
            </form>
        </AuthSplitLayout>
    );
}

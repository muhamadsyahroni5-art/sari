<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Laravel\Socialite\Contracts\User as SocialiteUser;
use Laravel\Socialite\Facades\Socialite;
use Spatie\Permission\Models\Role;
use Throwable;

class KeycloakController extends Controller
{
    public function __construct(
        protected ActivityLogService $activityLog,
    ) {}

    public function redirect(): RedirectResponse
    {
        return Socialite::driver('keycloak')->redirect();
    }

    public function callback(): RedirectResponse
    {
        try {
            $keycloakUser = Socialite::driver('keycloak')->user();
        } catch (Throwable) {
            return redirect()->route('login')->withErrors([
                'email' => 'Login Keycloak gagal atau dibatalkan.',
            ]);
        }

        $email = $keycloakUser->getEmail();

        if (! $email) {
            return redirect()->route('login')->withErrors([
                'email' => 'Email tidak tersedia dari Keycloak.',
            ]);
        }

        $user = User::query()->where('keycloak_id', $keycloakUser->getId())->first();

        if (! $user) {
            $user = User::query()->where('email', $email)->first();
        }

        if ($user) {
            $user->forceFill([
                'keycloak_id' => $keycloakUser->getId(),
                'name' => $keycloakUser->getName() ?: $user->name,
                'email' => $email,
                'email_verified_at' => $user->email_verified_at ?? now(),
            ])->save();
        } else {
            $user = User::query()->create([
                'keycloak_id' => $keycloakUser->getId(),
                'name' => $keycloakUser->getName() ?: Str::before($email, '@'),
                'email' => $email,
                'email_verified_at' => now(),
                'password' => null,
                'is_active' => true,
            ]);
        }

        if (! $user->is_active) {
            return redirect()->route('login')->withErrors([
                'email' => 'Akun Anda tidak aktif.',
            ]);
        }

        $syncedRoles = $this->syncRolesFromKeycloak($user, $keycloakUser);

        Auth::login($user, true);
        request()->session()->regenerate();
        $this->activityLog->log(
            'login',
            'auth',
            $user,
            'User logged in via Keycloak: '.$user->email.($syncedRoles === [] ? '' : ' | roles: '.implode(',', $syncedRoles))
        );

        return redirect()->intended(route('dashboard', absolute: false));
    }

    public function logout(): RedirectResponse
    {
        $user = Auth::user();

        Auth::guard('web')->logout();
        request()->session()->invalidate();
        request()->session()->regenerateToken();

        if ($user) {
            $this->activityLog->log('logout', 'auth', $user, 'User logged out: '.$user->email);
        }

        $keycloakEnabled = filled(config('services.keycloak.client_id'))
            && filled(config('services.keycloak.base_url'))
            && filled(config('services.keycloak.redirect'));

        if ($keycloakEnabled) {
            try {
                return redirect(Socialite::driver('keycloak')->getLogoutUrl(
                    config('app.url'),
                    config('services.keycloak.client_id'),
                ));
            } catch (Throwable) {
                return redirect('/');
            }
        }

        return redirect('/');
    }

    /**
     * @return array<int, string>
     */
    private function syncRolesFromKeycloak(User $user, SocialiteUser $keycloakUser): array
    {
        $raw = $keycloakUser->getRaw();
        $tokenPayload = $this->decodeJwtPayload($keycloakUser->token ?? null);

        $roles = collect([
            ...data_get($raw, 'realm_access.roles', []),
            ...data_get($raw, 'resource_access.'.config('services.keycloak.client_id').'.roles', []),
            ...data_get($tokenPayload, 'realm_access.roles', []),
            ...data_get($tokenPayload, 'resource_access.'.config('services.keycloak.client_id').'.roles', []),
        ])
            ->filter(fn ($role) => is_string($role) && $role !== '')
            ->unique()
            ->values();

        $allowed = Role::query()->whereIn('name', $roles->all())->pluck('name')->all();

        if ($allowed !== []) {
            $user->syncRoles($allowed);
        }

        return $allowed;
    }

    /**
     * @return array<string, mixed>
     */
    private function decodeJwtPayload(?string $jwt): array
    {
        if (! is_string($jwt) || substr_count($jwt, '.') !== 2) {
            return [];
        }

        try {
            $payload = base64_decode(strtr(explode('.', $jwt)[1], '-_', '+/'), true);
            $decoded = json_decode($payload ?: '', true, flags: JSON_THROW_ON_ERROR);

            return is_array($decoded) ? $decoded : [];
        } catch (Throwable) {
            return [];
        }
    }
}

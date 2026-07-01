<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        $settings = Cache::remember('settings.app', 86400, fn () => Setting::whereIn('key', ['app_logo', 'app_favicon', 'app_name'])
            ->pluck('value', 'key')
            ->toArray()
        );

        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => $settings['app_name'] ?? config('app.name'),
            'appLogo' => $settings['app_logo'] ?? null,
            'appFavicon' => isset($settings['app_favicon']) && $settings['app_favicon'] ? asset($settings['app_favicon']) : null,
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
            ],
            'auth' => [
                'user' => $user ? $user->load(['roles', 'unit']) : null,
                'permissions' => $user ? $user->getAllPermissions()->pluck('name') : [],
            ],
        ];
    }
}

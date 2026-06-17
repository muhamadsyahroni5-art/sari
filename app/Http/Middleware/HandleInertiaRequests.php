<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        $user = $request->user();

        $appLogo = Setting::where('key', 'app_logo')->first();
        $appFavicon = Setting::where('key', 'app_favicon')->first();
        $appName = Setting::where('key', 'app_name')->first();

        return array_merge(parent::share($request), [
            ...parent::share($request),
            'name' => $appName?->value ?: config('app.name'),
            'appLogo' => $appLogo?->value ?: null,
            'appFavicon' => $appFavicon?->value ?: null,
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $user ? $user->load(['roles', 'unit']) : null,
                'permissions' => $user ? $user->getAllPermissions()->pluck('name') : [],
            ],
        ]);
    }
}

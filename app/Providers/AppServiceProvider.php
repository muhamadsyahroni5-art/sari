<?php

namespace App\Providers;

use App\Models\Archive;
use App\Models\Setting;
use App\Observers\ArchiveObserver;
use Carbon\Carbon;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Archive::observe(ArchiveObserver::class);

        View::composer('*', function ($view) {
            $settings = Setting::whereIn('key', [
                'app_favicon', 'app_name', 'app_description',
                'institution_name', 'institution_address', 'institution_phone', 'institution_email',
            ])->get()->keyBy('key');

            $get = fn (string $key, string $fallback = '') => $settings->get($key)?->value ?: $fallback;

            $view->with('sharedFavicon', $get('app_favicon'));
            $view->with('sharedAppName', $get('app_name', config('app.name')));
            $view->with('sharedAppDescription', $get('app_description'));
            $view->with('sharedInstitutionName', $get('institution_name'));
            $view->with('sharedInstitutionAddress', $get('institution_address'));
            $view->with('sharedInstitutionPhone', $get('institution_phone'));
            $view->with('sharedInstitutionEmail', $get('institution_email'));
        });

        Carbon::serializeUsing(function (Carbon $carbon) {
            return $carbon->setTimezone('Asia/Jakarta')->format('Y-m-d\TH:i:sP');
        });
    }
}

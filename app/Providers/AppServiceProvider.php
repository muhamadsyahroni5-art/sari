<?php

namespace App\Providers;

use App\Models\Archive;
use App\Observers\ArchiveObserver;
use Carbon\Carbon;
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

        Carbon::serializeUsing(function (Carbon $carbon) {
            return $carbon->setTimezone('Asia/Jakarta')->format('Y-m-d\TH:i:sP');
        });
    }
}

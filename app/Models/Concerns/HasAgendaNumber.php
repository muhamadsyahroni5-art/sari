<?php

namespace App\Models\Concerns;

use App\Models\AgendaCounter;
use Illuminate\Support\Facades\DB;

trait HasAgendaNumber
{
    public static function nextAgendaNumber(?int $tahun = null): string
    {
        $tahun = $tahun ?? (int) now()->format('Y');

        return DB::transaction(function () use ($tahun) {
            AgendaCounter::insertOrIgnore([
                'jenis' => static::agendaPrefix(),
                'tahun' => $tahun,
                'counter' => 0,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $counter = AgendaCounter::where('jenis', static::agendaPrefix())
                ->where('tahun', $tahun)
                ->lockForUpdate()
                ->first();

            $counter->increment('counter');
            $counter->refresh();

            return static::formatAgendaNumber($tahun, $counter->counter);
        });
    }

    public static function previewAgendaNumber(?int $tahun = null): string
    {
        $tahun = $tahun ?? (int) now()->format('Y');

        $counter = (int) AgendaCounter::where('jenis', static::agendaPrefix())
            ->where('tahun', $tahun)
            ->value('counter');

        return static::formatAgendaNumber($tahun, $counter + 1);
    }

    protected static function formatAgendaNumber(int $tahun, int $urut): string
    {
        return sprintf('%s/%s/%03d', static::agendaPrefix(), $tahun, $urut);
    }

    abstract protected static function agendaPrefix(): string;
}

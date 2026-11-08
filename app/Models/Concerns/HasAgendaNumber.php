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

            // Self-heal: counter may lag behind letters created with an explicit number.
            $base = max((int) $counter->counter, static::maxAgendaSequence($tahun));
            $counter->counter = $base + 1;
            $counter->save();

            return static::formatAgendaNumber($tahun, $counter->counter);
        });
    }

    public static function previewAgendaNumber(?int $tahun = null): string
    {
        $tahun = $tahun ?? (int) now()->format('Y');

        $counter = (int) AgendaCounter::where('jenis', static::agendaPrefix())
            ->where('tahun', $tahun)
            ->value('counter');

        $base = max($counter, static::maxAgendaSequence($tahun));

        return static::formatAgendaNumber($tahun, $base + 1);
    }

    protected static function maxAgendaSequence(int $tahun): int
    {
        $prefix = static::agendaPrefix().'/'.$tahun.'/';

        $max = static::where('nomor_agenda', 'like', $prefix.'%')->max('nomor_agenda');

        if (! $max) {
            return 0;
        }

        $parts = explode('/', $max);

        return (int) end($parts);
    }

    protected static function formatAgendaNumber(int $tahun, int $urut): string
    {
        return sprintf('%s/%s/%03d', static::agendaPrefix(), $tahun, $urut);
    }

    abstract protected static function agendaPrefix(): string;
}

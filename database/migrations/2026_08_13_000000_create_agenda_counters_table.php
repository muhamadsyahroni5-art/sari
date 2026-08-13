<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agenda_counters', function (Blueprint $table) {
            $table->id();
            $table->string('jenis', 10);
            $table->smallInteger('tahun');
            $table->unsignedBigInteger('counter')->default(0);
            $table->timestamps();

            $table->unique(['jenis', 'tahun']);
        });

        $this->seedCounter('incoming_letters', 'SM');
        $this->seedCounter('outgoing_letters', 'SK');
    }

    public function down(): void
    {
        Schema::dropIfExists('agenda_counters');
    }

    private function seedCounter(string $table, string $jenis): void
    {
        $counters = DB::table($table)
            ->select('nomor_agenda', 'created_at')
            ->where('nomor_agenda', 'like', "{$jenis}/%")
            ->get()
            ->reduce(function (array $carry, object $row) {
                $tahun = (int) substr((string) $row->created_at, 0, 4);

                if (preg_match('/\/(\d+)$/', $row->nomor_agenda, $m)) {
                    $carry[$tahun] = max($carry[$tahun] ?? 0, (int) $m[1]);
                }

                return $carry;
            }, []);

        foreach ($counters as $tahun => $counter) {
            DB::table('agenda_counters')->insert([
                'jenis' => $jenis,
                'tahun' => $tahun,
                'counter' => $counter,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
};

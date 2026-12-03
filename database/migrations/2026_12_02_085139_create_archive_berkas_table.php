<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('archive_berkas')) {
            Schema::create('archive_berkas', function (Blueprint $table) {
                $table->id();
                $table->string('nomor_berkas')->unique();
                $table->integer('nomor_urut')->default(1);
                $table->string('kode_klasifikasi');
                $table->string('nama_berkas');
                $table->year('tahun');
                $table->foreignId('retention_schedule_id')->nullable()->constrained('retention_schedules')->nullOnDelete();
                $table->string('kode_unit');
                $table->foreignId('security_level_id')->constrained('security_levels')->restrictOnDelete();
                $table->foreignId('storage_location_id')->nullable()->constrained('storage_locations')->nullOnDelete();
                $table->string('nomor_rak')->nullable();
                $table->string('nomor_boks')->nullable();
                $table->string('kategori_arsip')->default('biasa')->index();
                $table->string('status')->default('active')->index();
                $table->text('keterangan')->nullable();
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();
                $table->softDeletes();

                $table->foreign('kode_klasifikasi')->references('kode_klasifikasi')->on('archive_classifications')->restrictOnDelete();
                $table->foreign('kode_unit')->references('kode_unit')->on('units')->restrictOnDelete();
                $table->index(['kode_klasifikasi', 'tahun']);
            });
        }

        if (! Schema::hasColumn('archives', 'berkas_id')) {
            Schema::table('archives', function (Blueprint $table) {
                $table->foreignId('berkas_id')->nullable()->after('id')->constrained('archive_berkas')->restrictOnDelete();
            });
        }

        if (! Schema::hasColumn('archives', 'nomor_item')) {
            Schema::table('archives', function (Blueprint $table) {
                $table->unsignedInteger('nomor_item')->nullable()->after('berkas_id');
            });
        }

        if (! Schema::hasColumn('archives', 'tanggal_naskah')) {
            Schema::table('archives', function (Blueprint $table) {
                $table->date('tanggal_naskah')->nullable()->after('tahun');
            });
        }

        if (! Schema::hasIndex('archives', ['berkas_id', 'nomor_item'])) {
            Schema::table('archives', function (Blueprint $table) {
                $table->unique(['berkas_id', 'nomor_item']);
            });
        }

        $this->backfillBerkas();
    }

    public function down(): void
    {
        Schema::table('archives', function (Blueprint $table) {
            if (Schema::hasIndex('archives', ['berkas_id', 'nomor_item'])) {
                $table->dropUnique(['berkas_id', 'nomor_item']);
            }
            if (Schema::hasColumn('archives', 'berkas_id')) {
                $table->dropConstrainedForeignId('berkas_id');
            }
            $table->dropColumn(array_values(array_filter([
                Schema::hasColumn('archives', 'nomor_item') ? 'nomor_item' : null,
                Schema::hasColumn('archives', 'tanggal_naskah') ? 'tanggal_naskah' : null,
            ])));
        });

        Schema::dropIfExists('archive_berkas');
    }

    /**
     * Setiap arsip lama dianggap satu berkas dengan satu isi berkas.
     */
    private function backfillBerkas(): void
    {
        $now = now();
        $counter = [];

        DB::table('archives')
            ->whereNull('berkas_id')
            ->orderBy('id')
            ->chunkById(200, function ($archives) use ($now, &$counter) {
                foreach ($archives as $archive) {
                    $kodeUnit = $archive->kode_unit
                        ?? DB::table('users')->where('id', $archive->created_by)->value('kode_unit');

                    if (! $kodeUnit) {
                        continue;
                    }

                    $key = $archive->kode_klasifikasi.'|'.$archive->tahun;
                    $counter[$key] = ($counter[$key] ?? 0) + 1;

                    $berkasId = DB::table('archive_berkas')->insertGetId([
                        'nomor_berkas' => $archive->nomor_arsip,
                        'nomor_urut' => $counter[$key],
                        'kode_klasifikasi' => $archive->kode_klasifikasi,
                        'nama_berkas' => $archive->judul_arsip,
                        'tahun' => $archive->tahun,
                        'retention_schedule_id' => $archive->retention_schedule_id,
                        'kode_unit' => $kodeUnit,
                        'security_level_id' => $archive->security_level_id,
                        'storage_location_id' => $archive->storage_location_id,
                        'nomor_rak' => $archive->nomor_rak,
                        'nomor_boks' => $archive->nomor_boks,
                        'kategori_arsip' => $archive->kategori_arsip ?? 'biasa',
                        'status' => $archive->status,
                        'keterangan' => $archive->keterangan,
                        'created_by' => $archive->created_by,
                        'created_at' => $archive->created_at ?? $now,
                        'updated_at' => $archive->updated_at ?? $now,
                    ]);

                    DB::table('archives')->where('id', $archive->id)->update([
                        'berkas_id' => $berkasId,
                        'nomor_item' => 1,
                    ]);
                }
            });
    }
};

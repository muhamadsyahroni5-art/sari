<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quality_controls', function (Blueprint $table) {
            $table->id();
            $table->foreignId('digitization_id')->constrained('digitizations')->cascadeOnDelete();
            $table->unsignedBigInteger('qc_by')->nullable();
            $table->string('hasil')->default('lolos');
            $table->text('catatan_qc')->nullable();
            $table->text('rekomendasi_perbaikan')->nullable();
            $table->timestamp('qc_at');
            $table->timestamps();

            $table->foreign('qc_by')->references('id')->on('users')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quality_controls');
    }
};

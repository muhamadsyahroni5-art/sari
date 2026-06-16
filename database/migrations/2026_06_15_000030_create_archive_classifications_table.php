<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('archive_classifications', function (Blueprint $table) {
            $table->id();
            $table->string('kode_klasifikasi')->unique();
            $table->string('nama_klasifikasi');
            $table->string('parent_kode')->nullable();
            $table->text('uraian')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::table('archive_classifications', function (Blueprint $table) {
            $table->index('kode_klasifikasi');
            $table->foreign('parent_kode')->references('kode_klasifikasi')->on('archive_classifications')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('archive_classifications');
    }
};

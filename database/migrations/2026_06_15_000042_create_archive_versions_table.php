<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('archive_versions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('archive_file_id')->constrained('archive_files')->cascadeOnDelete();
            $table->integer('versi');
            $table->string('file_path');
            $table->string('file_hash');
            $table->bigInteger('file_size');
            $table->text('catatan_perubahan')->nullable();
            $table->unsignedBigInteger('created_by')->nullable();
            $table->timestamps();

            $table->foreign('created_by')->references('id')->on('users')->nullOnDelete();
            $table->unique(['archive_file_id', 'versi']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('archive_versions');
    }
};

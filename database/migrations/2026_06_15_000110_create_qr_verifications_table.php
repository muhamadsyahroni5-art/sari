<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('qr_verifications', function (Blueprint $table) {
            $table->id();
            $table->string('qr_token')->unique();
            $table->morphs('verifiable');
            $table->string('file_hash');
            $table->string('nomor_dokumen');
            $table->string('judul_dokumen');
            $table->string('status')->default('active');
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();

            $table->index('qr_token');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('qr_verifications');
    }
};

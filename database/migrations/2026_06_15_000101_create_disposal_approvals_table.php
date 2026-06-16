<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('disposal_approvals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('archive_disposal_id')->constrained('archive_disposals')->cascadeOnDelete();
            $table->unsignedBigInteger('user_id');
            $table->string('tahap');
            $table->string('keputusan');
            $table->text('catatan')->nullable();
            $table->timestamp('approved_at');
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('disposal_approvals');
    }
};

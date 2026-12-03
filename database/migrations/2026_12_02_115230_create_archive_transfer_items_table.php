<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('archive_transfer_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('archive_transfer_id')->constrained('archive_transfers')->cascadeOnDelete();
            $table->foreignId('archive_id')->constrained('archives')->restrictOnDelete();
            $table->timestamps();

            $table->unique(['archive_transfer_id', 'archive_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('archive_transfer_items');
    }
};

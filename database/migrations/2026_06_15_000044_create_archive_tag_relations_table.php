<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('archive_tag_relations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('archive_id')->constrained('archives')->cascadeOnDelete();
            $table->foreignId('archive_tag_id')->constrained('archive_tags')->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['archive_id', 'archive_tag_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('archive_tag_relations');
    }
};

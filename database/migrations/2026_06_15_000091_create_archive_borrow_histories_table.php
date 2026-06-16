<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('archive_borrow_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('archive_borrow_id')->constrained('archive_borrows')->cascadeOnDelete();
            $table->string('status_dari');
            $table->string('status_ke');
            $table->unsignedBigInteger('user_id');
            $table->text('keterangan')->nullable();
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('archive_borrow_histories');
    }
};

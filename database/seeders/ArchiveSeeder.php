<?php

namespace Database\Seeders;

use App\Models\Archive;
use Illuminate\Database\Seeder;

class ArchiveSeeder extends Seeder
{
    public function run(): void
    {
        if (Archive::count() > 0) {
            return;
        }

        Archive::factory()->draft()->count(3)->create();
        Archive::factory()->verification()->count(2)->create();
        Archive::factory()->active()->count(3)->create();
        Archive::factory()->inactive()->count(2)->create();
    }
}

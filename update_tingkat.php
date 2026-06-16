<?php

require __DIR__.'/vendor/autoload.php';
$app = require __DIR__.'/bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

use App\Models\ArchiveClassification;
use Illuminate\Contracts\Console\Kernel;

foreach (ArchiveClassification::all() as $c) {
    $tingkat = 0;
    $parent = $c->parent;
    while ($parent) {
        $tingkat++;
        $parent = $parent->parent;
    }
    if ($c->tingkat !== $tingkat) {
        $c->update(['tingkat' => $tingkat]);
        echo $c->kode_klasifikasi.' => tingkat '.$tingkat."\n";
    }
}
echo "Done\n";

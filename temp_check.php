<?php

use Illuminate\Contracts\Console\Kernel;

require __DIR__.'/vendor/autoload.php';
$app = require __DIR__.'/bootstrap/app.php';
$app->make(Kernel::class)->bootstrap();

echo "archive_borrows columns:\n";
foreach (Schema::getColumnListing('archive_borrows') as $col) {
    echo "  - $col\n";
}
echo "\narchives columns:\n";
foreach (Schema::getColumnListing('archives') as $col) {
    echo "  - $col\n";
}

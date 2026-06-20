<?php
require __DIR__ . '/vendor/autoload.php';
$app = require __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

$a = App\Models\Archive::with(['classification', 'unit', 'securityLevel', 'creator', 'files', 'tags', 'storageLocation', 'retentionSchedule'])->first();
$html = view('exports.archive-pdf', ['archive' => $a, 'qrSvg' => 'data:image/png;base64,test']);
echo 'OK: ' . strlen($html->render()) . " chars\n";

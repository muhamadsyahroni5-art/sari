<?php

use App\Models\AgendaCounter;
use App\Models\IncomingLetter;
use App\Models\OutgoingLetter;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;

test('nextAgendaNumber generates unique sequential numbers per type and year', function () {
    $first = IncomingLetter::nextAgendaNumber();
    $second = IncomingLetter::nextAgendaNumber();

    expect($first)->toBe('SM/'.now()->format('Y').'/001');
    expect($second)->toBe('SM/'.now()->format('Y').'/002');

    expect(OutgoingLetter::nextAgendaNumber())->toBe('SK/'.now()->format('Y').'/001');
    expect(OutgoingLetter::nextAgendaNumber())->toBe('SK/'.now()->format('Y').'/002');
});

test('nextAgendaNumber never returns duplicate numbers across calls', function () {
    $numbers = collect(range(1, 25))
        ->map(fn () => IncomingLetter::nextAgendaNumber())
        ->all();

    expect(count($numbers))->toBe(count(array_unique($numbers)));
});

test('previewAgendaNumber does not consume the counter', function () {
    $preview = IncomingLetter::previewAgendaNumber();

    expect(IncomingLetter::previewAgendaNumber())->toBe($preview);
    expect(IncomingLetter::nextAgendaNumber())->toBe($preview);
});

test('nextAgendaNumber continues from existing counter', function () {
    AgendaCounter::create([
        'jenis' => 'SM',
        'tahun' => (int) now()->format('Y'),
        'counter' => 10,
    ]);

    expect(IncomingLetter::nextAgendaNumber())->toBe('SM/'.now()->format('Y').'/011');
});

test('agenda counters are independent per year', function () {
    $lastYear = (int) now()->format('Y') - 1;

    expect(IncomingLetter::nextAgendaNumber($lastYear))->toBe('SM/'.$lastYear.'/001');
    expect(IncomingLetter::nextAgendaNumber())->toBe('SM/'.now()->format('Y').'/001');
});

test('store auto-generates unique nomor_agenda through the counter', function () {
    $this->seed(DatabaseSeeder::class);
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $this->actingAs($user)->post(route('admin.incoming-letters.store'), [
        'nomor_surat' => 'AGENDA/COUNTER/001',
        'tanggal_surat' => now()->format('Y-m-d'),
        'tanggal_diterima' => now()->format('Y-m-d'),
        'pengirim' => 'PT Counter',
        'perihal' => 'Counter Test',
        'kode_klasifikasi' => 'BA',
        'kode_unit_tujuan' => 'UK-001',
        'tingkat_keamanan' => 'terbuka',
        'sifat' => 'biasa',
    ]);

    $letter = IncomingLetter::where('nomor_surat', 'AGENDA/COUNTER/001')->first();

    expect($letter)->not->toBeNull();
    expect($letter->nomor_agenda)->toMatch('/^SM\/\d{4}\/\d{3}$/');
    expect(IncomingLetter::nextAgendaNumber())->not->toBe($letter->nomor_agenda);
});

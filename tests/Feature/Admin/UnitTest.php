<?php

use App\Models\Unit;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

test('index displays paginated units', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.units.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/units/index')
    );
});

test('create form is accessible', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.units.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/units/create')
    );
});

test('unit can be created with valid data', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.units.store'), [
        'kode_unit' => 'UK-999',
        'nama_unit' => 'Unit Test Baru',
        'status' => 'aktif',
        'alamat' => 'Jl. Test No. 1',
        'telepon' => '021-12345678',
    ]);

    $response->assertRedirect(route('admin.units.index'));
    $this->assertDatabaseHas('units', [
        'kode_unit' => 'UK-999',
        'nama_unit' => 'Unit Test Baru',
    ]);
});

test('unit can be updated', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $unit = Unit::where('kode_unit', 'UK-008')->first();

    $response = $this->actingAs($user)->put(route('admin.units.update', $unit), [
        'nama_unit' => 'Unit Test Update',
        'status' => 'nonaktif',
        'alamat' => 'Alamat baru',
        'telepon' => '021-87654321',
    ]);

    $response->assertRedirect(route('admin.units.index'));
    $this->assertDatabaseHas('units', [
        'kode_unit' => 'UK-008',
        'nama_unit' => 'Unit Test Update',
        'status' => 'nonaktif',
    ]);
});

test('unit can be deleted', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $unit = Unit::create([
        'kode_unit' => 'UK-997',
        'nama_unit' => 'Unit To Delete',
        'status' => 'aktif',
    ]);

    $response = $this->actingAs($user)->delete(route('admin.units.destroy', $unit));

    $response->assertRedirect(route('admin.units.index'));
    $this->assertSoftDeleted($unit);
});

test('validation errors shown when creating unit with invalid data', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.units.store'), [
        'kode_unit' => '',
        'nama_unit' => '',
        'status' => 'invalid_status',
    ]);

    $response->assertSessionHasErrors(['kode_unit', 'nama_unit', 'status']);
});

test('guest is redirected when accessing units', function () {
    $response = $this->get(route('admin.units.index'));
    $response->assertRedirect(route('login'));

    $response = $this->get(route('admin.units.create'));
    $response->assertRedirect(route('login'));
});

test('unit cannot be deleted if it has children', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $unit = Unit::where('kode_unit', 'UK-001')->first();

    $response = $this->actingAs($user)->delete(route('admin.units.destroy', $unit));

    $response->assertSessionHas('error');
    $this->assertDatabaseHas('units', [
        'kode_unit' => 'UK-001',
    ]);
});

test('show page displays unit details', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $unit = Unit::where('kode_unit', 'UK-001')->first();

    $response = $this->actingAs($user)->get(route('admin.units.show', $unit));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/units/show')
        ->has('unit')
        ->has('stats')
    );
});

test('show page returns 404 for non-existent unit', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get('/admin/units/UK-NONEXIST');

    $response->assertNotFound();
});

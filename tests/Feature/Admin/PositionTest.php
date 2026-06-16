<?php

use App\Models\Position;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

test('index displays paginated positions', function () {
    Position::factory()->count(3)->create();

    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.positions.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/positions/index'));
});

test('create form is accessible', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.positions.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/positions/create'));
});

test('position can be created with valid data', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.positions.store'), [
        'kode_jabatan' => 'J-999',
        'nama_jabatan' => 'Kepala Testing',
        'kode_unit' => 'UK-001',
        'level' => 'kepala',
        'deskripsi' => 'Testing jabatan',
    ]);

    $response->assertRedirect(route('admin.positions.index'));
    $this->assertDatabaseHas('positions', [
        'kode_jabatan' => 'J-999',
        'nama_jabatan' => 'Kepala Testing',
    ]);
});

test('position can be updated', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $position = Position::factory()->create();

    $response = $this->actingAs($user)->put(route('admin.positions.update', $position), [
        'nama_jabatan' => 'Staff Ahli Testing',
        'kode_unit' => 'UK-001',
        'level' => 'staff_ahli',
    ]);

    $response->assertRedirect(route('admin.positions.index'));
    $this->assertDatabaseHas('positions', [
        'kode_jabatan' => $position->kode_jabatan,
        'nama_jabatan' => 'Staff Ahli Testing',
        'level' => 'staff_ahli',
    ]);
});

test('position can be deleted', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $position = Position::factory()->create();

    $response = $this->actingAs($user)->delete(route('admin.positions.destroy', $position));

    $response->assertRedirect(route('admin.positions.index'));
    $this->assertSoftDeleted($position);
});

test('validation errors shown when creating position with invalid data', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.positions.store'), [
        'kode_jabatan' => '',
        'nama_jabatan' => '',
        'kode_unit' => '',
    ]);

    $response->assertSessionHasErrors(['kode_jabatan', 'nama_jabatan', 'kode_unit']);
});

test('guest is redirected when accessing positions', function () {
    $response = $this->get(route('admin.positions.index'));
    $response->assertRedirect(route('login'));

    $response = $this->get(route('admin.positions.create'));
    $response->assertRedirect(route('login'));
});

test('show page displays position details', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $position = Position::factory()->create();

    $response = $this->actingAs($user)->get(route('admin.positions.show', $position));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/positions/show')
        ->has('position')
        ->has('stats')
        ->has('users')
    );
});

test('show page returns 404 for non-existent position', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get('/admin/positions/J-NONEXIST');

    $response->assertNotFound();
});

test('position cannot be deleted if it has users', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $position = Position::factory()->create();

    // Assign the position to the user
    $user->update(['position_id' => $position->id]);

    $response = $this->actingAs($user)->delete(route('admin.positions.destroy', $position));

    $response->assertSessionHas('error');
    $this->assertDatabaseHas('positions', [
        'kode_jabatan' => $position->kode_jabatan,
    ]);
});

test('index shows stats and filters', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    Position::factory()->count(5)->create();

    $response = $this->actingAs($user)->get(route('admin.positions.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/positions/index')
        ->has('stats')
        ->has('filters')
        ->has('units')
    );
});

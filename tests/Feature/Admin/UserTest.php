<?php

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

test('index accessible to super_admin', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.users.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/users/index')
    );
});

test('index can be searched by name, nip, or email', function () {
    $admin = User::where('email', 'superadmin@siadi.test')->first();
    $target = User::factory()->create(['name' => 'Zulkifli Pencarian', 'nip' => '9999999999999999', 'email' => 'zulkifli@siadi.test']);

    $response = $this->actingAs($admin)->get(route('admin.users.index', ['search' => 'Zulkifli']));

    $response->assertInertia(fn (Assert $page) => $page->component('admin/users/index')
        ->has('users.data', 1)
        ->where('users.data.0.id', $target->id)
        ->where('filters.search', 'Zulkifli')
    );
});

test('not accessible to petugas_pengolah', function () {
    $user = User::where('email', 'petugas@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.users.index'));

    $response->assertForbidden();
});

test('user can be created with a role', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.users.store'), [
        'name' => 'User Test Baru',
        'email' => 'testbaru@siadi.test',
        'password' => 'password123',
        'kode_unit' => 'UK-001',
        'position_id' => '',
        'role' => 'petugas_pengolah',
    ]);

    $response->assertRedirect(route('admin.users.index'));
    $this->assertDatabaseHas('users', [
        'email' => 'testbaru@siadi.test',
        'name' => 'User Test Baru',
    ]);

    $created = User::where('email', 'testbaru@siadi.test')->first();
    expect($created->hasRole('petugas_pengolah'))->toBeTrue();
});

test('user can be updated', function () {
    $admin = User::where('email', 'superadmin@siadi.test')->first();
    $target = User::where('email', 'petugas@siadi.test')->first();

    $response = $this->actingAs($admin)->put(route('admin.users.update', $target), [
        'name' => 'Petugas Updated',
        'email' => 'petugas@siadi.test',
        'kode_unit' => 'UK-001',
        'role' => 'petugas_pengolah',
        'is_active' => true,
    ]);

    $response->assertRedirect(route('admin.users.index'));
    $this->assertDatabaseHas('users', [
        'id' => $target->id,
        'name' => 'Petugas Updated',
    ]);
});

test('user can be deactivated', function () {
    $admin = User::where('email', 'superadmin@siadi.test')->first();
    $target = User::where('email', 'petugas@siadi.test')->first();

    $response = $this->actingAs($admin)
        ->from(route('admin.users.index'))
        ->patch(route('admin.users.deactivate', $target));

    $response->assertRedirect(route('admin.users.index'));
    $this->assertDatabaseHas('users', [
        'id' => $target->id,
        'is_active' => 0,
    ]);
});

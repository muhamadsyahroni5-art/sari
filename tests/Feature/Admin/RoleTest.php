<?php

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

beforeEach(function () {
    $this->superAdmin = User::where('email', 'superadmin@siadi.test')->first();
    $this->adminArsip = User::where('email', 'admin@siadi.test')->first();
    $this->pimpinan = User::where('email', 'pimpinan@siadi.test')->first();
    $this->petugas = User::where('email', 'petugas@siadi.test')->first();
});

test('guest is redirected to login', function () {
    $this->get(route('admin.roles.index'))->assertRedirect(route('login'));
    $this->get(route('admin.roles.create'))->assertRedirect(route('login'));
    $this->post(route('admin.roles.store'))->assertRedirect(route('login'));
    $this->get(route('admin.roles.edit', Role::first()))->assertRedirect(route('login'));
    $this->put(route('admin.roles.update', Role::first()))->assertRedirect(route('login'));
    $this->delete(route('admin.roles.destroy', Role::first()))->assertRedirect(route('login'));
});

test('non-super-admin users cannot access roles index', function () {
    $this->actingAs($this->adminArsip)->get(route('admin.roles.index'))->assertForbidden();
    $this->actingAs($this->pimpinan)->get(route('admin.roles.index'))->assertForbidden();
    $this->actingAs($this->petugas)->get(route('admin.roles.index'))->assertForbidden();
});

test('non-super-admin users cannot access roles create', function () {
    $this->actingAs($this->adminArsip)->get(route('admin.roles.create'))->assertForbidden();
    $this->actingAs($this->pimpinan)->get(route('admin.roles.create'))->assertForbidden();
    $this->actingAs($this->petugas)->get(route('admin.roles.create'))->assertForbidden();
});

test('non-super-admin users cannot store roles', function () {
    $this->actingAs($this->adminArsip)->post(route('admin.roles.store'))->assertForbidden();
    $this->actingAs($this->pimpinan)->post(route('admin.roles.store'))->assertForbidden();
    $this->actingAs($this->petugas)->post(route('admin.roles.store'))->assertForbidden();
});

test('non-super-admin users cannot access roles edit', function () {
    $role = Role::first();
    $this->actingAs($this->adminArsip)->get(route('admin.roles.edit', $role))->assertForbidden();
    $this->actingAs($this->pimpinan)->get(route('admin.roles.edit', $role))->assertForbidden();
    $this->actingAs($this->petugas)->get(route('admin.roles.edit', $role))->assertForbidden();
});

test('non-super-admin users cannot update roles', function () {
    $role = Role::first();
    $this->actingAs($this->adminArsip)->put(route('admin.roles.update', $role))->assertForbidden();
    $this->actingAs($this->pimpinan)->put(route('admin.roles.update', $role))->assertForbidden();
    $this->actingAs($this->petugas)->put(route('admin.roles.update', $role))->assertForbidden();
});

test('non-super-admin users cannot destroy roles', function () {
    $role = Role::first();
    $this->actingAs($this->adminArsip)->delete(route('admin.roles.destroy', $role))->assertForbidden();
    $this->actingAs($this->pimpinan)->delete(route('admin.roles.destroy', $role))->assertForbidden();
    $this->actingAs($this->petugas)->delete(route('admin.roles.destroy', $role))->assertForbidden();
});

test('super_admin can view roles index', function () {
    $response = $this->actingAs($this->superAdmin)->get(route('admin.roles.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/roles/index')
        ->has('roles.data')
        ->has('stats')
        ->where('stats.total_roles', Role::count())
        ->where('stats.total_permissions', Permission::count())
    );
});

test('super_admin can view roles create form', function () {
    $response = $this->actingAs($this->superAdmin)->get(route('admin.roles.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/roles/create')
        ->has('permissions')
    );
});

test('super_admin can store a new role', function () {
    $permission = Permission::first();

    $response = $this->actingAs($this->superAdmin)->post(route('admin.roles.store'), [
        'name' => 'custom_role',
        'permissions' => [$permission->id],
    ]);

    $response->assertRedirect(route('admin.roles.index'));
    $response->assertSessionHas('success');

    $this->assertDatabaseHas('roles', ['name' => 'custom_role']);
    $this->assertDatabaseHas('role_has_permissions', [
        'role_id' => Role::where('name', 'custom_role')->first()->id,
        'permission_id' => $permission->id,
    ]);
});

test('store validates required fields', function () {
    $response = $this->actingAs($this->superAdmin)->post(route('admin.roles.store'), [
        'name' => '',
    ]);

    $response->assertSessionHasErrors('name');
});

test('store validates unique name', function () {
    $response = $this->actingAs($this->superAdmin)->post(route('admin.roles.store'), [
        'name' => 'super_admin',
    ]);

    $response->assertSessionHasErrors('name');
});

test('store validates permission exists', function () {
    $response = $this->actingAs($this->superAdmin)->post(route('admin.roles.store'), [
        'name' => 'another_role',
        'permissions' => [99999],
    ]);

    $response->assertSessionHasErrors('permissions.0');
});

test('store with no permissions creates role without permissions', function () {
    $response = $this->actingAs($this->superAdmin)->post(route('admin.roles.store'), [
        'name' => 'empty_role',
    ]);

    $response->assertRedirect(route('admin.roles.index'));

    $role = Role::where('name', 'empty_role')->first();
    expect($role)->not->toBeNull();
    expect($role->permissions()->count())->toBe(0);
});

test('super_admin can view roles edit form', function () {
    $role = Role::where('name', 'super_admin')->first();

    $response = $this->actingAs($this->superAdmin)->get(route('admin.roles.edit', $role));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/roles/edit')
        ->has('role')
        ->has('permissions')
        ->where('role.id', $role->id)
    );
});

test('super_admin can update a role', function () {
    $role = Role::create(['name' => 'updatable_role']);
    $permission = Permission::first();

    $response = $this->actingAs($this->superAdmin)->put(route('admin.roles.update', $role), [
        'name' => 'updated_role',
        'permissions' => [$permission->id],
    ]);

    $response->assertRedirect(route('admin.roles.index'));
    $response->assertSessionHas('success');

    $this->assertDatabaseHas('roles', ['name' => 'updated_role']);
    $this->assertDatabaseMissing('roles', ['name' => 'updatable_role']);

    $role->refresh();
    expect($role->permissions->pluck('id')->toArray())->toContain($permission->id);
});

test('update validates required fields', function () {
    $role = Role::first();

    $response = $this->actingAs($this->superAdmin)->put(route('admin.roles.update', $role), [
        'name' => '',
    ]);

    $response->assertSessionHasErrors('name');
});

test('update validates unique name ignoring current role', function () {
    $role = Role::where('name', 'super_admin')->first();

    $response = $this->actingAs($this->superAdmin)->put(route('admin.roles.update', $role), [
        'name' => 'super_admin',
        'permissions' => [],
    ]);

    $response->assertRedirect(route('admin.roles.index'));
});

test('update can sync new permissions', function () {
    $role = Role::create(['name' => 'sync_test_role']);
    $permissions = Permission::take(2)->get();

    $this->actingAs($this->superAdmin)->put(route('admin.roles.update', $role), [
        'name' => 'sync_test_role',
        'permissions' => $permissions->pluck('id')->toArray(),
    ]);

    expect($role->refresh()->permissions->count())->toBe(2);

    $this->actingAs($this->superAdmin)->put(route('admin.roles.update', $role), [
        'name' => 'sync_test_role',
        'permissions' => [$permissions->first()->id],
    ]);

    expect($role->refresh()->permissions->count())->toBe(1);
});

test('super_admin can destroy a role without users', function () {
    $role = Role::create(['name' => 'deletable_role']);

    $response = $this->actingAs($this->superAdmin)->delete(route('admin.roles.destroy', $role));

    $response->assertRedirect(route('admin.roles.index'));
    $response->assertSessionHas('success');
    $this->assertDatabaseMissing('roles', ['id' => $role->id]);
});

test('cannot destroy a role that still has users', function () {
    $role = Role::where('name', 'super_admin')->first();

    $response = $this->actingAs($this->superAdmin)->delete(route('admin.roles.destroy', $role));

    $response->assertRedirect();
    $response->assertSessionHas('error');
    $this->assertDatabaseHas('roles', ['id' => $role->id]);
});

test('petugas_surat role seeded with surat module permissions', function () {
    $role = Role::where('name', 'petugas_surat')->first();

    expect($role)->not->toBeNull();
    expect($role->hasPermissionTo('incoming_letters.view'))->toBeTrue();
    expect($role->hasPermissionTo('incoming_letters.create'))->toBeTrue();
    expect($role->hasPermissionTo('outgoing_letters.view'))->toBeTrue();
    expect($role->hasPermissionTo('outgoing_letters.create'))->toBeTrue();
    expect($role->hasPermissionTo('outgoing_letters.send'))->toBeTrue();
    expect($role->hasPermissionTo('dispositions.view'))->toBeTrue();
    expect($role->hasPermissionTo('dispositions.create'))->toBeTrue();
    expect($role->hasPermissionTo('dashboard.view'))->toBeTrue();
    expect($role->hasPermissionTo('archives.view'))->toBeFalse();
});

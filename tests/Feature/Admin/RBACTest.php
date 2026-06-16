<?php

use App\Models\User;
use Database\Seeders\DatabaseSeeder;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

beforeEach(function () {
    $this->superAdmin = User::where('email', 'superadmin@siadi.test')->first();
    $this->adminArsip = User::where('email', 'admin@siadi.test')->first();
    $this->pimpinan = User::where('email', 'pimpinan@siadi.test')->first();
    $this->petugas = User::where('email', 'petugas@siadi.test')->first();
});

test('super_admin can access settings', function () {
    $response = $this->actingAs($this->superAdmin)->get(route('admin.settings.index'));
    $response->assertOk();
});

test('admin_arsip cannot access settings', function () {
    $response = $this->actingAs($this->adminArsip)->get(route('admin.settings.index'));
    $response->assertForbidden();
});

test('super_admin can access users', function () {
    $response = $this->actingAs($this->superAdmin)->get(route('admin.users.index'));
    $response->assertOk();
});

test('petugas_pengolah cannot access users', function () {
    $response = $this->actingAs($this->petugas)->get(route('admin.users.index'));
    $response->assertForbidden();
});

test('all roles can access archives index', function () {
    $response = $this->actingAs($this->superAdmin)->get(route('admin.archives.index'));
    $response->assertOk();

    $response = $this->actingAs($this->adminArsip)->get(route('admin.archives.index'));
    $response->assertOk();

    $response = $this->actingAs($this->pimpinan)->get(route('admin.archives.index'));
    $response->assertOk();

    $response = $this->actingAs($this->petugas)->get(route('admin.archives.index'));
    $response->assertOk();
});

test('pimpinan can access retentions', function () {
    $response = $this->actingAs($this->pimpinan)->get(route('admin.retentions.index'));
    $response->assertOk();
});

test('petugas_pengolah cannot access retentions create', function () {
    $response = $this->actingAs($this->petugas)->get(route('admin.retentions.create'));
    $response->assertForbidden();
});

test('admin_arsip can access retentions create', function () {
    $response = $this->actingAs($this->adminArsip)->get(route('admin.retentions.create'));
    $response->assertOk();
});

test('guest is redirected to login for all admin routes', function () {
    $this->get(route('admin.dashboard.index'))->assertRedirect(route('login'));
    $this->get(route('admin.archives.index'))->assertRedirect(route('login'));
    $this->get(route('admin.units.index'))->assertRedirect(route('login'));
    $this->get(route('admin.users.index'))->assertRedirect(route('login'));
    $this->get(route('admin.settings.index'))->assertRedirect(route('login'));
});

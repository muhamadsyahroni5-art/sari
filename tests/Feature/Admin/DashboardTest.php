<?php

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

test('dashboard page is displayed', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.dashboard.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('admin/dashboard/index')
    );
});

test('guests are redirected to login', function () {
    $response = $this->get(route('admin.dashboard.index'));
    $response->assertRedirect(route('login'));
});

test('petugas_surat is redirected to surat dashboard', function () {
    $user = User::factory()->create();
    $user->assignRole('petugas_surat');

    $response = $this->actingAs($user)->get(route('admin.dashboard.index'));

    $response->assertRedirect(route('admin.dashboard.surat'));
});

<?php

use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\UnitSeeder;

test('guests are redirected to the login page', function () {
    $this->get('/dashboard')->assertRedirect('/login');
});

test('authenticated users can visit the dashboard', function () {
    $this->seed([RolePermissionSeeder::class, UnitSeeder::class]);

    $user = User::factory()->create();
    $user->assignRole('super_admin');

    $this->actingAs($user)->followingRedirects()->get('/dashboard')->assertOk();
});

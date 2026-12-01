<?php

use App\Models\User;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialiteUser;
use Spatie\Permission\Models\Role;

test('keycloak redirect sends user to provider', function () {
    config()->set('services.keycloak', [
        'client_id' => 'client',
        'client_secret' => 'secret',
        'redirect' => 'http://localhost/auth/keycloak/callback',
        'base_url' => 'https://keycloak.test',
        'realms' => 'master',
    ]);

    Socialite::fake('keycloak');

    $this->get(route('auth.keycloak.redirect'))->assertRedirect();
});

test('keycloak callback provisions a new user', function () {
    config()->set('services.keycloak', [
        'client_id' => 'client',
        'client_secret' => 'secret',
        'redirect' => 'http://localhost/auth/keycloak/callback',
        'base_url' => 'https://keycloak.test',
        'realms' => 'master',
    ]);

    Socialite::fake('keycloak', (new SocialiteUser)->map([
        'id' => 'kc-123',
        'name' => 'Keycloak User',
        'email' => 'kc@example.com',
    ]));

    $response = $this->get(route('auth.keycloak.callback'));

    $this->assertAuthenticated();
    $response->assertRedirect(route('dashboard', absolute: false));
    $this->assertDatabaseHas('users', [
        'email' => 'kc@example.com',
        'keycloak_id' => 'kc-123',
        'name' => 'Keycloak User',
        'is_active' => 1,
    ]);
});

test('keycloak callback links existing local user by email', function () {
    config()->set('services.keycloak', [
        'client_id' => 'client',
        'client_secret' => 'secret',
        'redirect' => 'http://localhost/auth/keycloak/callback',
        'base_url' => 'https://keycloak.test',
        'realms' => 'master',
    ]);

    $user = User::factory()->create(['email' => 'existing@example.com', 'name' => 'Old Name']);

    Socialite::fake('keycloak', (new SocialiteUser)->map([
        'id' => 'kc-999',
        'name' => 'New Name',
        'email' => 'existing@example.com',
    ]));

    $this->get(route('auth.keycloak.callback'));

    $this->assertAuthenticatedAs($user->fresh());
    $this->assertDatabaseHas('users', [
        'id' => $user->id,
        'email' => 'existing@example.com',
        'keycloak_id' => 'kc-999',
        'name' => 'New Name',
    ]);
});

test('inactive keycloak user cannot login', function () {
    config()->set('services.keycloak', [
        'client_id' => 'client',
        'client_secret' => 'secret',
        'redirect' => 'http://localhost/auth/keycloak/callback',
        'base_url' => 'https://keycloak.test',
        'realms' => 'master',
    ]);

    User::factory()->create(['email' => 'inactive@example.com', 'is_active' => false]);

    Socialite::fake('keycloak', (new SocialiteUser)->map([
        'id' => 'kc-inactive',
        'name' => 'Inactive',
        'email' => 'inactive@example.com',
    ]));

    $response = $this->get(route('auth.keycloak.callback'));

    $this->assertGuest();
    $response->assertRedirect(route('login'));
    $response->assertSessionHasErrors('email');
});

test('keycloak callback syncs allowed app roles from keycloak claims', function () {
    config()->set('services.keycloak', [
        'client_id' => 'client',
        'client_secret' => 'secret',
        'redirect' => 'http://localhost/auth/keycloak/callback',
        'base_url' => 'https://keycloak.test',
        'realms' => 'master',
    ]);

    Role::findOrCreate('petugas_pengolah');
    Role::findOrCreate('pimpinan');

    $user = User::factory()->create(['email' => 'role@example.com']);

    Socialite::fake('keycloak', (new SocialiteUser)->map([
        'id' => 'kc-role',
        'name' => 'Role User',
        'email' => 'role@example.com',
    ])->setRaw([
        'sub' => 'kc-role',
        'email' => 'role@example.com',
        'realm_access' => ['roles' => ['petugas_pengolah', 'unknown-role']],
        'resource_access' => ['client' => ['roles' => ['pimpinan']]],
    ]));

    $this->get(route('auth.keycloak.callback'));

    expect($user->fresh()->getRoleNames()->sort()->values()->all())
        ->toBe(['petugas_pengolah', 'pimpinan']);
});

test('keycloak callback does not remove local roles when keycloak sends no mapped roles', function () {
    config()->set('services.keycloak', [
        'client_id' => 'client',
        'client_secret' => 'secret',
        'redirect' => 'http://localhost/auth/keycloak/callback',
        'base_url' => 'https://keycloak.test',
        'realms' => 'master',
    ]);

    Role::findOrCreate('petugas_pengolah');
    $user = User::factory()->create(['email' => 'keep@example.com']);
    $user->assignRole('petugas_pengolah');

    Socialite::fake('keycloak', (new SocialiteUser)->map([
        'id' => 'kc-keep',
        'name' => 'Keep Role',
        'email' => 'keep@example.com',
    ])->setRaw([
        'sub' => 'kc-keep',
        'email' => 'keep@example.com',
        'realm_access' => ['roles' => ['offline_access']],
    ]));

    $this->get(route('auth.keycloak.callback'));

    expect($user->fresh()->hasRole('petugas_pengolah'))->toBeTrue();
});

test('inactive local user cannot login with password', function () {
    $user = User::factory()->create(['is_active' => false]);

    $this->post('/', [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertGuest();
});

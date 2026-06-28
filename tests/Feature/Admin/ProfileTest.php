<?php

use App\Models\Position;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

test('profile page is displayed', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.profile.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/profile/index')
        ->has('positions')
    );
});

test('profile page passes positions to view', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->get(route('admin.profile.index'));

    $response->assertInertia(fn (Assert $page) => $page
        ->component('admin/profile/index')
        ->has('positions')
        ->where('positions.0.id', fn ($id) => is_int($id))
        ->where('positions.0.nama_jabatan', fn ($name) => is_string($name))
    );
});

test('profile can be updated', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $position = Position::factory()->create();

    $response = $this->actingAs($user)->post(route('admin.profile.update'), [
        'name' => 'Updated Name',
        'email' => 'updated@siadi.test',
        'nip' => '198001012010011001',
        'pangkat' => 'III/d',
        'telepon' => '08123456789',
        'position_id' => $position->id,
    ]);

    $response->assertSessionHas('success');
    $response->assertRedirect();

    $user->refresh();
    expect($user->name)->toBe('Updated Name');
    expect($user->email)->toBe('updated@siadi.test');
    expect($user->nip)->toBe('198001012010011001');
    expect($user->pangkat)->toBe('III/d');
    expect($user->telepon)->toBe('08123456789');
    expect($user->position_id)->toBe($position->id);
});

test('updating email resets email verification', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $user->email_verified_at = now();
    $user->save();

    $this->actingAs($user)->post(route('admin.profile.update'), [
        'name' => $user->name,
        'email' => 'newemail@siadi.test',
    ]);

    expect($user->refresh()->email_verified_at)->toBeNull();
});

test('updating same email keeps verification', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $user->email_verified_at = now();
    $user->save();

    $this->actingAs($user)->post(route('admin.profile.update'), [
        'name' => $user->name,
        'email' => $user->email,
    ]);

    expect($user->refresh()->email_verified_at)->not->toBeNull();
});

test('profile update requires name', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.profile.update'), [
        'name' => '',
        'email' => 'test@siadi.test',
    ]);

    $response->assertSessionHasErrors(['name']);
});

test('profile update requires valid email', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.profile.update'), [
        'name' => 'Test',
        'email' => 'not-an-email',
    ]);

    $response->assertSessionHasErrors(['email']);
});

test('profile update requires unique email', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $otherUser = User::factory()->create(['email' => 'other@siadi.test']);

    $response = $this->actingAs($user)->post(route('admin.profile.update'), [
        'name' => 'Test',
        'email' => $otherUser->email,
    ]);

    $response->assertSessionHasErrors(['email']);
});

test('profile update allows own email', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.profile.update'), [
        'name' => 'Updated',
        'email' => $user->email,
    ]);

    $response->assertSessionHasNoErrors();
});

test('profile update accepts optional fields as null', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $this->actingAs($user)->post(route('admin.profile.update'), [
        'name' => 'Test',
        'email' => 'optional@siadi.test',
        'nip' => null,
        'pangkat' => null,
        'telepon' => null,
        'position_id' => null,
    ]);

    $user->refresh();
    expect($user->nip)->toBeNull();
    expect($user->pangkat)->toBeNull();
    expect($user->telepon)->toBeNull();
    expect($user->position_id)->toBeNull();
});

test('password can be updated', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $user->password = Hash::make('current-password');
    $user->save();

    $response = $this->actingAs($user)->post(route('admin.profile.password'), [
        'current_password' => 'current-password',
        'password' => 'NewPassword123!',
        'password_confirmation' => 'NewPassword123!',
    ]);

    $response->assertSessionHas('success');
    $response->assertRedirect();
    expect(Hash::check('NewPassword123!', $user->refresh()->password))->toBeTrue();
});

test('password update requires current password', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.profile.password'), [
        'current_password' => 'wrong-password',
        'password' => 'NewPassword123!',
        'password_confirmation' => 'NewPassword123!',
    ]);

    $response->assertSessionHasErrors(['current_password']);
});

test('password update requires confirmation', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $user->password = Hash::make('current-password');
    $user->save();

    $response = $this->actingAs($user)->post(route('admin.profile.password'), [
        'current_password' => 'current-password',
        'password' => 'NewPassword123!',
        'password_confirmation' => 'Mismatch123!',
    ]);

    $response->assertSessionHasErrors(['password']);
});

test('password update requires strong password', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $user->password = Hash::make('current-password');
    $user->save();

    $response = $this->actingAs($user)->post(route('admin.profile.password'), [
        'current_password' => 'current-password',
        'password' => '123',
        'password_confirmation' => '123',
    ]);

    $response->assertSessionHasErrors(['password']);
});

test('photo can be uploaded', function () {
    Storage::fake('public');
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.profile.photo'), [
        'photo' => UploadedFile::fake()->image('profile.jpg'),
    ]);

    $response->assertSessionHas('success');
    $response->assertRedirect();

    $user->refresh();
    expect($user->photo)->not->toBeNull();
    Storage::disk('public')->assertExists($user->photo);
});

test('photo upload requires valid image', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.profile.photo'), [
        'photo' => 'not-a-file',
    ]);

    $response->assertSessionHasErrors(['photo']);
});

test('photo upload rejects non-image file', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.profile.photo'), [
        'photo' => UploadedFile::fake()->create('document.pdf', 100),
    ]);

    $response->assertSessionHasErrors(['photo']);
});

test('photo upload rejects oversized file', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $response = $this->actingAs($user)->post(route('admin.profile.photo'), [
        'photo' => UploadedFile::fake()->image('large.jpg')->size(3000),
    ]);

    $response->assertSessionHasErrors(['photo']);
});

test('uploading new photo deletes old photo', function () {
    Storage::fake('public');
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $oldPhoto = UploadedFile::fake()->image('old.jpg');
    $oldPath = $oldPhoto->store('photos', 'public');
    $user->update(['photo' => $oldPath]);

    $this->actingAs($user)->post(route('admin.profile.photo'), [
        'photo' => UploadedFile::fake()->image('new.jpg'),
    ]);

    Storage::disk('public')->assertMissing($oldPath);

    $user->refresh();
    expect($user->photo)->not->toBe($oldPath);
});

test('photo can be deleted', function () {
    Storage::fake('public');
    $user = User::where('email', 'superadmin@siadi.test')->first();

    $photo = UploadedFile::fake()->image('profile.jpg');
    $path = $photo->store('photos', 'public');
    $user->update(['photo' => $path]);

    $response = $this->actingAs($user)->delete(route('admin.profile.photo.destroy'));

    $response->assertSessionHas('success');
    $response->assertRedirect();

    Storage::disk('public')->assertMissing($path);
    expect($user->refresh()->photo)->toBeNull();
});

test('delete photo works when no photo exists', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $user->update(['photo' => null]);

    $response = $this->actingAs($user)->delete(route('admin.profile.photo.destroy'));

    $response->assertSessionHas('success');
    $response->assertRedirect();
});

test('guest is redirected to login for profile index', function () {
    $response = $this->get(route('admin.profile.index'));

    $response->assertRedirect(route('login'));
});

test('guest is redirected to login for profile update', function () {
    $response = $this->post(route('admin.profile.update'));

    $response->assertRedirect(route('login'));
});

test('guest is redirected to login for password update', function () {
    $response = $this->post(route('admin.profile.password'));

    $response->assertRedirect(route('login'));
});

test('guest is redirected to login for photo upload', function () {
    $response = $this->post(route('admin.profile.photo'));

    $response->assertRedirect(route('login'));
});

test('guest is redirected to login for photo delete', function () {
    $response = $this->delete(route('admin.profile.photo.destroy'));

    $response->assertRedirect(route('login'));
});

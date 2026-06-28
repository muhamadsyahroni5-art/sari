<?php

use App\Models\Archive;
use App\Models\ArchiveFile;
use App\Models\ArchiveVersion;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(fn () => $this->seed(DatabaseSeeder::class));

// === Guest Access ===

test('guest is redirected to login for all archive file routes', function () {
    $this->post(route('admin.archives.upload', 1))->assertRedirect(route('login'));
    $this->delete(route('admin.archive-files.destroy', 1))->assertRedirect(route('login'));
    $this->get(route('admin.archive-files.download', 1))->assertRedirect(route('login'));
    $this->get(route('admin.archive-files.view', 1))->assertRedirect(route('login'));
    $this->post(route('admin.archive-files.restore-version', 1))->assertRedirect(route('login'));
    $this->get(route('admin.archive-files.versions', 1))->assertRedirect(route('login'));
});

// === Upload ===

test('file can be uploaded to archive', function () {
    Storage::fake('local');
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $archive = Archive::factory()->create();

    $response = $this->actingAs($user)->post(route('admin.archives.upload', $archive), [
        'file' => UploadedFile::fake()->create('document.pdf', 100),
        'nama_file' => 'Test Document',
    ]);

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('archive_files', [
        'archive_id' => $archive->id,
        'nama_file' => 'Test Document',
        'original_name' => 'document.pdf',
        'uploaded_by' => $user->id,
    ]);
    Storage::disk('local')->assertExists('archives/'.$archive->id.'/');
});

test('upload requires a valid file', function () {
    Storage::fake('local');
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $archive = Archive::factory()->create();

    $response = $this->actingAs($user)->post(route('admin.archives.upload', $archive), []);
    $response->assertSessionHasErrors(['file']);

    $response = $this->actingAs($user)->post(route('admin.archives.upload', $archive), [
        'file' => UploadedFile::fake()->create('script.exe', 100),
    ]);
    $response->assertSessionHasErrors(['file']);
});

test('upload rejects file exceeding max size', function () {
    Storage::fake('local');
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $archive = Archive::factory()->create();

    $response = $this->actingAs($user)->post(route('admin.archives.upload', $archive), [
        'file' => UploadedFile::fake()->create('huge.pdf', 200000),
    ]);
    $response->assertSessionHasErrors(['file']);
});

test('upload creates primary file when no files exist', function () {
    Storage::fake('local');
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $archive = Archive::factory()->create();

    $this->actingAs($user)->post(route('admin.archives.upload', $archive), [
        'file' => UploadedFile::fake()->create('primary.pdf', 100),
    ]);

    $archiveFile = $archive->files()->first();
    expect($archiveFile->is_primary)->toBeTrue();
    expect($archiveFile->urutan)->toBe(0);
});

test('upload uses nama_file as fallback when not provided', function () {
    Storage::fake('local');
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $archive = Archive::factory()->create();

    $this->actingAs($user)->post(route('admin.archives.upload', $archive), [
        'file' => UploadedFile::fake()->create('report.pdf', 100),
    ]);

    $this->assertDatabaseHas('archive_files', [
        'archive_id' => $archive->id,
        'nama_file' => 'report.pdf',
    ]);
});

// === Versions Page ===

test('versions route is accessible by authenticated user', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $archive = Archive::factory()->create();

    $this->actingAs($user)->get(route('admin.archive-files.versions', $archive));
})->skip(fn () => 'Requires built frontend (resources/js/pages/admin/archives/files.tsx)');

// === Download ===

test('file can be downloaded', function () {
    Storage::fake('local');
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $archive = Archive::factory()->create();
    $filePath = 'archives/'.$archive->id.'/download_test.pdf';
    Storage::disk('local')->put($filePath, 'downloadable content');

    $archiveFile = ArchiveFile::create([
        'archive_id' => $archive->id,
        'nama_file' => 'Download Test',
        'file_path' => $filePath,
        'mime_type' => 'application/pdf',
        'file_size' => 100,
        'file_hash' => hash('sha256', 'downloadable content'),
        'original_name' => 'download_test.pdf',
        'disk' => 'local',
        'uploaded_by' => $user->id,
    ]);

    $response = $this->actingAs($user)->get(route('admin.archive-files.download', $archiveFile));

    $response->assertOk();
});

test('download returns error when file is missing from storage', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $archive = Archive::factory()->create();
    $archiveFile = ArchiveFile::create([
        'archive_id' => $archive->id,
        'nama_file' => 'Missing File',
        'file_path' => 'archives/'.$archive->id.'/nonexistent.pdf',
        'mime_type' => 'application/pdf',
        'file_size' => 100,
        'file_hash' => 'fakehash',
        'original_name' => 'nonexistent.pdf',
        'disk' => 'local',
        'uploaded_by' => $user->id,
    ]);

    $response = $this->actingAs($user)->get(route('admin.archive-files.download', $archiveFile));

    $response->assertSessionHas('error');
});

// === View ===

test('file can be viewed inline', function () {
    Storage::fake('local');
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $archive = Archive::factory()->create();
    $filePath = 'archives/'.$archive->id.'/view_test.pdf';
    Storage::disk('local')->put($filePath, 'viewable content');

    $archiveFile = ArchiveFile::create([
        'archive_id' => $archive->id,
        'nama_file' => 'View Test',
        'file_path' => $filePath,
        'mime_type' => 'application/pdf',
        'file_size' => 100,
        'file_hash' => hash('sha256', 'viewable content'),
        'original_name' => 'view_test.pdf',
        'disk' => 'local',
        'uploaded_by' => $user->id,
    ]);

    $response = $this->actingAs($user)->get(route('admin.archive-files.view', $archiveFile));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
});

test('view returns error when file is missing from storage', function () {
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $archive = Archive::factory()->create();
    $archiveFile = ArchiveFile::create([
        'archive_id' => $archive->id,
        'nama_file' => 'Missing View',
        'file_path' => 'archives/'.$archive->id.'/nonexistent.pdf',
        'mime_type' => 'application/pdf',
        'file_size' => 100,
        'file_hash' => 'fakehash',
        'original_name' => 'nonexistent.pdf',
        'disk' => 'local',
        'uploaded_by' => $user->id,
    ]);

    $response = $this->actingAs($user)->get(route('admin.archive-files.view', $archiveFile));

    $response->assertSessionHas('error');
});

// === Delete ===

test('file can be deleted', function () {
    Storage::fake('local');
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $archive = Archive::factory()->create();
    $filePath = 'archives/'.$archive->id.'/delete_test.pdf';
    Storage::disk('local')->put($filePath, 'delete me');

    $archiveFile = ArchiveFile::create([
        'archive_id' => $archive->id,
        'nama_file' => 'Delete Test',
        'file_path' => $filePath,
        'mime_type' => 'application/pdf',
        'file_size' => 100,
        'file_hash' => hash('sha256', 'delete me'),
        'original_name' => 'delete_test.pdf',
        'disk' => 'local',
        'uploaded_by' => $user->id,
    ]);

    $response = $this->actingAs($user)->delete(route('admin.archive-files.destroy', $archiveFile));

    $response->assertSessionHas('success');
    $this->assertSoftDeleted($archiveFile);
    Storage::disk('local')->assertMissing($filePath);
});

// === Restore Version ===

test('version can be restored from existing file', function () {
    Storage::fake('local');
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $archive = Archive::factory()->create();
    $filePath = 'archives/'.$archive->id.'/version_test.pdf';
    Storage::disk('local')->put($filePath, 'version content');

    $archiveFile = ArchiveFile::create([
        'archive_id' => $archive->id,
        'nama_file' => 'Version Test',
        'file_path' => $filePath,
        'mime_type' => 'application/pdf',
        'file_size' => 100,
        'file_hash' => hash('sha256', 'version content'),
        'original_name' => 'version_test.pdf',
        'disk' => 'local',
        'uploaded_by' => $user->id,
    ]);

    $response = $this->actingAs($user)->post(route('admin.archive-files.restore-version', $archiveFile));

    $response->assertSessionHas('success');
    $this->assertDatabaseHas('archive_versions', [
        'archive_file_id' => $archiveFile->id,
        'versi' => 1,
        'file_hash' => $archiveFile->file_hash,
        'created_by' => $user->id,
    ]);
});

test('restore version creates incremented version numbers', function () {
    Storage::fake('local');
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $archive = Archive::factory()->create();
    $filePath = 'archives/'.$archive->id.'/version_inc.pdf';
    Storage::disk('local')->put($filePath, 'increment test');

    $archiveFile = ArchiveFile::create([
        'archive_id' => $archive->id,
        'nama_file' => 'Version Increment',
        'file_path' => $filePath,
        'mime_type' => 'application/pdf',
        'file_size' => 100,
        'file_hash' => hash('sha256', 'increment test'),
        'original_name' => 'version_inc.pdf',
        'disk' => 'local',
        'uploaded_by' => $user->id,
    ]);

    $this->actingAs($user)->post(route('admin.archive-files.restore-version', $archiveFile));
    $this->actingAs($user)->post(route('admin.archive-files.restore-version', $archiveFile));

    $versions = ArchiveVersion::where('archive_file_id', $archiveFile->id)
        ->orderBy('versi')
        ->get();

    expect($versions)->toHaveCount(2);
    expect($versions[0]->versi)->toBe(1);
    expect($versions[1]->versi)->toBe(2);
});

// === Authorization: Role-based Access ===

test('pimpinan cannot upload, delete, or restore version', function () {
    $user = User::where('email', 'pimpinan@siadi.test')->first();
    $archive = Archive::factory()->create();
    $archiveFile = ArchiveFile::create([
        'archive_id' => $archive->id,
        'nama_file' => 'Pimpinan Blocked',
        'file_path' => 'blocked.pdf',
        'mime_type' => 'application/pdf',
        'file_size' => 100,
        'file_hash' => 'hash',
        'original_name' => 'blocked.pdf',
        'disk' => 'local',
        'uploaded_by' => $user->id,
    ]);

    $this->actingAs($user)
        ->post(route('admin.archives.upload', $archive), [
            'file' => UploadedFile::fake()->create('doc.pdf', 100),
        ])
        ->assertForbidden();

    $this->actingAs($user)
        ->delete(route('admin.archive-files.destroy', $archiveFile))
        ->assertForbidden();

    $this->actingAs($user)
        ->post(route('admin.archive-files.restore-version', $archiveFile))
        ->assertForbidden();
});

test('pimpinan can download and view files', function () {
    Storage::fake('local');
    $user = User::where('email', 'pimpinan@siadi.test')->first();
    $archive = Archive::factory()->create();
    $filePath = 'archives/'.$archive->id.'/pimpinan_access.pdf';
    Storage::disk('local')->put($filePath, 'pimpinan content');

    $archiveFile = ArchiveFile::create([
        'archive_id' => $archive->id,
        'nama_file' => 'Pimpinan Access',
        'file_path' => $filePath,
        'mime_type' => 'application/pdf',
        'file_size' => 100,
        'file_hash' => hash('sha256', 'pimpinan content'),
        'original_name' => 'pimpinan_access.pdf',
        'disk' => 'local',
        'uploaded_by' => $user->id,
    ]);

    $this->actingAs($user)->get(route('admin.archive-files.download', $archiveFile))->assertOk();
    $this->actingAs($user)->get(route('admin.archive-files.view', $archiveFile))->assertOk();
});

test('petugas cannot delete files', function () {
    Storage::fake('local');
    $user = User::where('email', 'petugas@siadi.test')->first();
    $admin = User::where('email', 'superadmin@siadi.test')->first();
    $archive = Archive::factory()->create();
    $filePath = 'archives/'.$archive->id.'/petugas_blocked.pdf';
    Storage::disk('local')->put($filePath, 'content');

    $archiveFile = ArchiveFile::create([
        'archive_id' => $archive->id,
        'nama_file' => 'Petugas Blocked',
        'file_path' => $filePath,
        'mime_type' => 'application/pdf',
        'file_size' => 100,
        'file_hash' => hash('sha256', 'content'),
        'original_name' => 'petugas_blocked.pdf',
        'disk' => 'local',
        'uploaded_by' => $admin->id,
    ]);

    $this->actingAs($user)
        ->delete(route('admin.archive-files.destroy', $archiveFile))
        ->assertForbidden();
});

test('petugas can upload, download, view, and restore version', function () {
    Storage::fake('local');
    $user = User::where('email', 'petugas@siadi.test')->first();
    $archive = Archive::factory()->create();

    $response = $this->actingAs($user)->post(route('admin.archives.upload', $archive), [
        'file' => UploadedFile::fake()->create('petugas_doc.pdf', 100),
        'nama_file' => 'Petugas Upload',
    ]);
    $response->assertSessionHas('success');

    $archiveFile = ArchiveFile::where('archive_id', $archive->id)->first();

    $this->actingAs($user)->get(route('admin.archive-files.download', $archiveFile))->assertOk();
    $this->actingAs($user)->get(route('admin.archive-files.view', $archiveFile))->assertOk();
    $this->actingAs($user)
        ->post(route('admin.archive-files.restore-version', $archiveFile))
        ->assertSessionHas('success');
});

test('admin arsip can perform all actions', function () {
    Storage::fake('local');
    $user = User::where('email', 'admin@siadi.test')->first();
    $archive = Archive::factory()->create();

    $response = $this->actingAs($user)->post(route('admin.archives.upload', $archive), [
        'file' => UploadedFile::fake()->create('admin_doc.pdf', 100),
        'nama_file' => 'Admin Upload',
    ]);
    $response->assertSessionHas('success');

    $archiveFile = ArchiveFile::where('archive_id', $archive->id)->first();

    $this->actingAs($user)->get(route('admin.archive-files.download', $archiveFile))->assertOk();
    $this->actingAs($user)->get(route('admin.archive-files.view', $archiveFile))->assertOk();

    $this->actingAs($user)
        ->post(route('admin.archive-files.restore-version', $archiveFile))
        ->assertSessionHas('success');

    $this->actingAs($user)
        ->delete(route('admin.archive-files.destroy', $archiveFile))
        ->assertSessionHas('success');
    $this->assertSoftDeleted($archiveFile);
});

test('super admin can perform all actions', function () {
    Storage::fake('local');
    $user = User::where('email', 'superadmin@siadi.test')->first();
    $archive = Archive::factory()->create();

    $response = $this->actingAs($user)->post(route('admin.archives.upload', $archive), [
        'file' => UploadedFile::fake()->create('superadmin_doc.pdf', 100),
        'nama_file' => 'Superadmin Upload',
    ]);
    $response->assertSessionHas('success');

    $archiveFile = ArchiveFile::where('archive_id', $archive->id)->first();

    $this->actingAs($user)->get(route('admin.archive-files.download', $archiveFile))->assertOk();
    $this->actingAs($user)->get(route('admin.archive-files.view', $archiveFile))->assertOk();

    $this->actingAs($user)
        ->post(route('admin.archive-files.restore-version', $archiveFile))
        ->assertSessionHas('success');
    $this->assertDatabaseHas('archive_versions', [
        'archive_file_id' => $archiveFile->id,
        'versi' => 1,
    ]);

    $this->actingAs($user)
        ->delete(route('admin.archive-files.destroy', $archiveFile))
        ->assertSessionHas('success');
    $this->assertSoftDeleted($archiveFile);
});

<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\BackupDatabaseJob;
use App\Models\Setting;
use App\Services\ActivityLogService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index(): Response
    {
        $settings = Setting::all()->groupBy('group');

        $backupFiles = collect(Storage::files('backups'))
            ->map(fn ($path) => [
                'name' => basename($path),
                'size' => Storage::size($path),
                'last_modified' => Storage::lastModified($path),
            ])
            ->sortByDesc('last_modified')
            ->values();

        $lastBackup = Setting::where('key', 'last_backup')->first();

        return Inertia::render('admin/settings/index', [
            'settings' => $settings,
            'backupFiles' => $backupFiles,
            'lastBackup' => $lastBackup?->value,
            'systemInfo' => [
                'php_version' => PHP_VERSION,
                'laravel_version' => app()->version(),
                'database' => config('database.default'),
                'environment' => app()->environment(),
                'debug_mode' => config('app.debug'),
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $key = $request->input('key');

        $rules = ['key' => 'required|string'];

        if (in_array($key, ['app_logo', 'app_favicon'])) {
            $rules['value'] = 'nullable|file|mimes:png,jpg,jpeg,svg,webp,ico|max:5120';
        } else {
            $rules['value'] = 'nullable|string';
        }

        $data = $request->validate($rules);

        $value = $data['value'] ?? '';

        if (in_array($key, ['app_logo', 'app_favicon'])) {
            if ($request->hasFile('value')) {
                $file = $request->file('value');
                if (! $file->isValid()) {
                    return back()->with('error', 'Upload gagal: '.$file->getErrorMessage());
                }
                $ext = $file->getClientOriginalExtension();
                $filename = $key.'.'.$ext;
                $path = $file->storeAs('uploads/settings', $filename, 'public');
                $value = Storage::disk('public')->url($path);
            } elseif ($value === '' || $value === null) {
                $setting = Setting::where('key', $key)->first();
                if ($setting?->value) {
                    $oldPath = str_replace(Storage::disk('public')->url(''), '', $setting->value);
                    if (Storage::disk('public')->exists($oldPath)) {
                        Storage::disk('public')->delete($oldPath);
                    }
                }
            }
        }

        Setting::updateOrCreate(
            ['key' => $key],
            ['value' => $value],
        );

        return back()->with('success', 'Pengaturan berhasil disimpan');
    }

    public function backup(): RedirectResponse
    {
        $queueConnection = config('queue.default');

        if ($queueConnection !== 'sync') {
            BackupDatabaseJob::dispatch(auth()->id());

            $this->activityLog->log('backup', 'settings', null, 'Database backup queued');

            return back()->with('success', 'Backup sedang diproses di latar belakang. Anda akan mendapat notifikasi setelah selesai.');
        }

        $filename = 'backup-'.now()->format('Y-m-d-H-i-s').'.sql';
        $path = 'backups/'.$filename;

        $connection = config('database.default');
        $result = $this->performBackup($connection, $path);

        if ($result !== true) {
            return back()->with('error', 'Backup gagal: '.$result);
        }

        $backupSetting = Setting::updateOrCreate(
            ['key' => 'last_backup'],
            ['value' => now()->toDateTimeString(), 'group' => 'system', 'deskripsi' => $filename],
        );

        $this->activityLog->log('backup', 'settings', $backupSetting, 'Database backup created: '.$filename);

        return back()->with('success', 'Backup berhasil dibuat: '.$filename);
    }

    public function restore(Request $request): RedirectResponse
    {
        $filename = $request->input('file');

        if ($filename) {
            $path = 'backups/'.$filename;
            if (! Storage::exists($path)) {
                return back()->with('error', 'File backup tidak ditemukan: '.$filename);
            }
        } else {
            $lastBackup = Setting::where('key', 'last_backup')->first();
            if (! $lastBackup || ! $lastBackup->deskripsi) {
                return back()->with('error', 'Tidak ada file backup ditemukan');
            }
            $filename = $lastBackup->deskripsi;
            $path = 'backups/'.$filename;
        }

        $connection = config('database.default');
        $result = $this->performRestore($connection, $path);

        if ($result !== true) {
            return back()->with('error', 'Restore gagal: '.$result);
        }

        $subject = Setting::where('key', 'last_backup')->first() ?? new Setting;
        $this->activityLog->log('restore', 'settings', $subject, 'Database restored from: '.$filename);

        return back()->with('success', 'Restore berhasil dari: '.$filename);
    }

    public function deleteBackup(string $filename): RedirectResponse
    {
        $path = 'backups/'.$filename;
        if (! Storage::exists($path)) {
            return back()->with('error', 'File backup tidak ditemukan');
        }

        Storage::delete($path);

        return back()->with('success', 'File backup berhasil dihapus: '.$filename);
    }

    public function clearCache(): RedirectResponse
    {
        Artisan::call('cache:clear');
        Artisan::call('config:clear');
        Artisan::call('view:clear');

        $this->activityLog->log('clear_cache', 'settings', null, 'Application cache cleared');

        return back()->with('success', 'Cache berhasil dibersihkan');
    }

    private function getBackupPath(string $path): string
    {
        return Storage::disk('local')->path($path);
    }

    private function performBackup(string $connection, string $path): true|string
    {
        $config = config("database.connections.$connection");

        $backupPath = $this->getBackupPath($path);
        $backupDir = dirname($backupPath);

        if (! is_dir($backupDir)) {
            mkdir($backupDir, 0755, true);
        }

        if ($config['driver'] === 'sqlite') {
            $dbPath = $config['database'];
            if ($dbPath === ':memory:') {
                return 'SQLite in-memory database cannot be backed up via file copy';
            }
            if (file_exists($dbPath)) {
                copy($dbPath, $backupPath);

                return true;
            }

            return 'Database file not found: '.$dbPath;
        }

        if ($config['driver'] === 'mysql') {
            $executable = $this->findExecutable('mysqldump');

            $cmd = sprintf(
                '%s --host=%s --port=%s --user=%s %s %s > %s 2>&1',
                escapeshellcmd($executable),
                escapeshellarg($config['host']),
                escapeshellarg((string) $config['port']),
                escapeshellarg((string) $config['username']),
                ! empty($config['password']) ? '--password='.escapeshellarg($config['password']) : '',
                escapeshellarg($config['database']),
                escapeshellarg($backupPath)
            );

            $output = null;
            $resultCode = null;
            exec($cmd, $output, $resultCode);

            if ($resultCode !== 0) {
                return implode("\n", $output) ?: 'mysqldump command failed (exit code: '.$resultCode.')';
            }

            if (! file_exists($backupPath) || filesize($backupPath) === 0) {
                @unlink($backupPath);

                return 'Backup file was not created or is empty';
            }

            return true;
        }

        return 'Unsupported database driver: '.$config['driver'];
    }

    private function performRestore(string $connection, string $path): true|string
    {
        $config = config("database.connections.$connection");

        if ($config['driver'] === 'sqlite') {
            $dbPath = $config['database'];
            if ($dbPath === ':memory:') {
                return 'SQLite in-memory database cannot be restored via file copy';
            }
            copy($this->getBackupPath($path), $dbPath);

            return true;
        }

        if ($config['driver'] === 'mysql') {
            $cmd = sprintf(
                '%s --host=%s --port=%s --user=%s %s %s < %s 2>&1',
                escapeshellcmd($this->findExecutable('mysql')),
                escapeshellarg($config['host']),
                escapeshellarg((string) $config['port']),
                escapeshellarg((string) $config['username']),
                ! empty($config['password']) ? '--password='.escapeshellarg($config['password']) : '',
                escapeshellarg($config['database']),
                escapeshellarg($this->getBackupPath($path))
            );

            $output = null;
            $resultCode = null;
            exec($cmd, $output, $resultCode);

            if ($resultCode !== 0) {
                return implode("\n", $output) ?: 'mysql command failed (exit code: '.$resultCode.')';
            }

            return true;
        }

        return 'Unsupported database driver: '.$config['driver'];
    }

    private function findExecutable(string $name): string
    {
        $laragonPaths = [
            "C:\\laragon\\bin\\mysql\\bin\\$name.exe",
            "C:\\laragon\\bin\\mysql\\bin\\$name",
        ];
        $xamppPaths = [
            "C:\\xampp\\mysql\\bin\\$name.exe",
        ];

        foreach ([...$laragonPaths, ...$xamppPaths] as $p) {
            if (file_exists($p)) {
                return '"'.$p.'"';
            }
        }

        $result = null;
        exec("which $name 2>/dev/null", $result, $code);
        if ($code === 0 && ! empty($result[0])) {
            return $result[0];
        }

        return $name;
    }
}

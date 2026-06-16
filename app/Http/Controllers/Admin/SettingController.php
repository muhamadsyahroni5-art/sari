<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class SettingController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLog,
    ) {}

    public function index()
    {
        $settings = Setting::all()->groupBy('group');

        return Inertia::render('admin/settings/index', [
            'settings' => $settings,
        ]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'key' => 'required|string',
            'value' => 'nullable|string',
        ]);

        Setting::updateOrCreate(
            ['key' => $data['key']],
            ['value' => $data['value']]
        );

        return back()->with('success', 'Pengaturan berhasil disimpan');
    }

    public function backup()
    {
        $filename = 'backup-'.now()->format('Y-m-d-H-i-s').'.sql';
        $path = 'backups/'.$filename;

        $connection = config('database.default');
        $result = $this->performBackup($connection, $path);

        if ($result !== true) {
            return back()->with('error', 'Backup gagal: '.$result);
        }

        Setting::updateOrCreate(
            ['key' => 'last_backup'],
            ['value' => now()->toDateTimeString(), 'group' => 'system', 'deskripsi' => $filename]
        );

        $this->activityLog->log('backup', 'settings', Setting::where('key', 'last_backup')->first(), 'Database backup created: '.$filename);

        return back()->with('success', 'Backup berhasil dibuat: '.$filename);
    }

    public function restore()
    {
        $lastBackup = Setting::where('key', 'last_backup')->first();
        if (! $lastBackup || ! $lastBackup->deskripsi) {
            return back()->with('error', 'Tidak ada file backup ditemukan');
        }

        $filename = $lastBackup->deskripsi;
        $path = 'backups/'.$filename;

        if (! Storage::exists($path)) {
            return back()->with('error', 'File backup tidak ditemukan: '.$filename);
        }

        $connection = config('database.default');
        $result = $this->performRestore($connection, $path);

        if ($result !== true) {
            return back()->with('error', 'Restore gagal: '.$result);
        }

        $this->activityLog->log('restore', 'settings', $lastBackup, 'Database restored from: '.$filename);

        return back()->with('success', 'Restore berhasil dari: '.$filename);
    }

    private function performBackup(string $connection, string $path): true|string
    {
        $config = config("database.connections.$connection");

        if ($config['driver'] === 'sqlite') {
            $dbPath = $config['database'];
            if ($dbPath === ':memory:') {
                return 'SQLite in-memory database cannot be backed up via file copy';
            }
            if (file_exists($dbPath)) {
                copy($dbPath, storage_path('app/'.$path));

                return true;
            }

            return 'Database file not found: '.$dbPath;
        }

        if ($config['driver'] === 'mysql') {
            $cmd = sprintf(
                '"%s" --host=%s --port=%s --user=%s %s %s > %s',
                $this->findExecutable('mysqldump'),
                escapeshellarg($config['host']),
                escapeshellarg((string) $config['port']),
                escapeshellarg((string) $config['username']),
                ! empty($config['password']) ? '--password='.escapeshellarg($config['password']) : '',
                escapeshellarg($config['database']),
                escapeshellarg(storage_path('app/'.$path))
            );

            $output = null;
            $resultCode = null;
            exec($cmd, $output, $resultCode);

            return $resultCode === 0 ? true : implode("\n", $output);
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
            copy(storage_path('app/'.$path), $dbPath);

            return true;
        }

        if ($config['driver'] === 'mysql') {
            $cmd = sprintf(
                '"%s" --host=%s --port=%s --user=%s %s %s < %s',
                $this->findExecutable('mysql'),
                escapeshellarg($config['host']),
                escapeshellarg((string) $config['port']),
                escapeshellarg((string) $config['username']),
                ! empty($config['password']) ? '--password='.escapeshellarg($config['password']) : '',
                escapeshellarg($config['database']),
                escapeshellarg(storage_path('app/'.$path))
            );

            $output = null;
            $resultCode = null;
            exec($cmd, $output, $resultCode);

            return $resultCode === 0 ? true : implode("\n", $output);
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
        $unixPath = "/usr/bin/$name";

        foreach ([...$laragonPaths, ...$xamppPaths] as $p) {
            if (file_exists($p)) {
                return '"'.$p.'"';
            }
        }

        $result = null;
        exec("where $name 2> NUL", $result, $code);
        if ($code === 0 && ! empty($result[0])) {
            return $result[0];
        }

        return $name;
    }
}

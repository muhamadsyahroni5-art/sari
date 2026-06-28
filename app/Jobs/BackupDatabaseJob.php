<?php

namespace App\Jobs;

use App\Models\Setting;
use App\Models\User;
use App\Notifications\ActionNotification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Storage;

class BackupDatabaseJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public int $userId,
    ) {}

    public function handle(): void
    {
        $filename = 'backup-'.now()->format('Y-m-d-H-i-s').'.sql';
        $path = 'backups/'.$filename;

        $connection = config('database.default');
        $result = $this->performBackup($connection, $path);

        $user = User::find($this->userId);

        if ($result === true) {
            Setting::updateOrCreate(
                ['key' => 'last_backup'],
                ['value' => now()->toDateTimeString(), 'group' => 'system', 'deskripsi' => $filename],
            );

            if ($user) {
                $user->notify(new ActionNotification(
                    'backup.completed',
                    'Backup database berhasil: '.$filename,
                    url('/admin/settings'),
                    'database',
                ));
            }
        } elseif ($user) {
            $user->notify(new ActionNotification(
                'backup.failed',
                'Backup database gagal: '.$result,
                null,
                'database',
            ));
        }
    }

    private function performBackup(string $connection, string $path): bool|string
    {
        $config = config("database.connections.{$connection}");

        if (! $config) {
            return "Connection '{$connection}' not found.";
        }

        $backupPath = Storage::disk('local')->path($path);
        $backupDir = dirname($backupPath);

        if (! is_dir($backupDir)) {
            mkdir($backupDir, 0755, true);
        }

        if ($config['driver'] === 'sqlite') {
            $dbPath = $config['database'];
            if (! file_exists($dbPath)) {
                return 'Database file not found.';
            }

            copy($dbPath, $backupPath);

            return true;
        }

        if ($config['driver'] === 'mysql') {
            $dumpPath = config('app.mysqldump_path', 'mysqldump');

            $command = sprintf(
                '%s --host=%s --port=%s --user=%s --password=%s %s > %s 2>&1',
                escapeshellcmd($dumpPath),
                escapeshellarg($config['host'] ?? '127.0.0.1'),
                escapeshellarg($config['port'] ?? '3306'),
                escapeshellarg($config['username']),
                escapeshellarg($config['password']),
                escapeshellarg($config['database']),
                escapeshellarg($backupPath),
            );

            if (array_key_exists('unix_socket', $config) && $config['unix_socket']) {
                $command = sprintf(
                    '%s --socket=%s --user=%s --password=%s %s > %s 2>&1',
                    escapeshellcmd($dumpPath),
                    escapeshellarg($config['unix_socket']),
                    escapeshellarg($config['username']),
                    escapeshellarg($config['password']),
                    escapeshellarg($config['database']),
                    escapeshellarg($backupPath),
                );
            }

            exec($command, $output, $exitCode);

            if ($exitCode !== 0) {
                return implode("\n", $output) ?: "mysqldump command failed (exit code: {$exitCode})";
            }

            if (! file_exists($backupPath) || filesize($backupPath) === 0) {
                @unlink($backupPath);

                return 'Backup file was not created or is empty';
            }

            return true;
        }

        return "Unsupported database driver: {$config['driver']}";
    }
}

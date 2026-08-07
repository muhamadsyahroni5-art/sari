<?php

namespace App\Http\Controllers\Admin\Concerns;

use App\Models\Setting;
use Illuminate\Support\Facades\Storage;
use Throwable;

trait UsesInstitutionLogo
{
    private function logoDataUri(): ?string
    {
        foreach ([
            public_path('favicon.png'),
            public_path('logo-kemenag1.png'),
            public_path('favicon.ico'),
            public_path('logo.svg'),
            public_path('logo-kemenag.png'),
        ] as $path) {
            if (is_file($path) && filesize($path) > 0) {
                $dataUri = $this->imageToPngDataUri($path);

                if ($dataUri) {
                    return $dataUri;
                }
            }
        }

        $faviconValue = Setting::where('key', 'app_favicon')->value('value');

        if ($faviconValue && str_starts_with($faviconValue, '/storage/')) {
            $absolutePath = Storage::disk('public')->path(substr($faviconValue, strlen('/storage/')));

            if (is_file($absolutePath) && filesize($absolutePath) > 0) {
                $dataUri = $this->imageToPngDataUri($absolutePath);

                if ($dataUri) {
                    return $dataUri;
                }
            }
        }

        return null;
    }

    private function imageToPngDataUri(string $path): ?string
    {
        if (! class_exists(\Imagick::class)) {
            $mime = mime_content_type($path);

            if (in_array($mime, ['image/png', 'image/jpeg'], true)) {
                return 'data:'.$mime.';base64,'.base64_encode((string) file_get_contents($path));
            }

            return null;
        }

        try {
            $image = new \Imagick;
            $image->setBackgroundColor(new \ImagickPixel('transparent'));
            $image->readImage($path);
            $image->setImageFormat('png');

            $dataUri = 'data:image/png;base64,'.base64_encode($image->getImageBlob());
            $image->clear();

            return $dataUri;
        } catch (Throwable) {
            return null;
        }
    }
}

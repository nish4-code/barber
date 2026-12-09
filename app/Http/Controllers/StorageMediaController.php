<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class StorageMediaController extends Controller
{
    public function __invoke(string $path): StreamedResponse
    {
        $normalized = ltrim($path, '/');

        if ($normalized === '' || str_contains($normalized, '..') || ! Storage::disk('public')->exists($normalized)) {
            abort(404);
        }

        return Storage::disk('public')->response($normalized, null, [
            'Cache-Control' => 'public, max-age=31536000',
        ]);
    }
}

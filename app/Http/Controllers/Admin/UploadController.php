<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreImageUpload;
use Illuminate\Http\JsonResponse;

class UploadController extends Controller
{
    public function store(StoreImageUpload $request): JsonResponse
    {
        $storedPath = $request->file('image')->store('landing', 'public');

        return response()->json([
            'data' => ['path' => '/storage/'.$storedPath],
        ], 201);
    }
}

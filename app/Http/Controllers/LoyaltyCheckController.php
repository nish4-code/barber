<?php

namespace App\Http\Controllers;

use App\Services\CustomerLoyaltyService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LoyaltyCheckController extends Controller
{
    public function __invoke(Request $request, CustomerLoyaltyService $loyalty): JsonResponse
    {
        $validated = $request->validate([
            'phone' => ['required', 'string', 'max:30'],
        ]);

        return response()->json([
            'data' => $loyalty->evaluateByPhone($validated['phone']),
        ]);
    }
}

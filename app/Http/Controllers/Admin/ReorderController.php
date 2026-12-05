<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AmbiencePoint;
use App\Models\NavLink;
use App\Models\PortfolioItem;
use App\Models\Service;
use App\Models\Testimonial;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ReorderController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $models = [
            'services' => Service::class,
            'portfolio-items' => PortfolioItem::class,
            'ambience-points' => AmbiencePoint::class,
            'nav-links' => NavLink::class,
            'testimonials' => Testimonial::class,
        ];

        $validated = $request->validate([
            'resource' => ['required', 'string', Rule::in(array_keys($models))],
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['required', 'integer'],
        ]);

        $modelClass = $models[$validated['resource']];

        DB::transaction(function () use ($modelClass, $validated): void {
            foreach (array_values($validated['ids']) as $index => $id) {
                $modelClass::query()
                    ->whereKey($id)
                    ->update(['sort_order' => $index + 1]);
            }
        });

        return response()->noContent();
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreAmbiencePoint;
use App\Http\Requests\Admin\UpdateAmbiencePoint;
use App\Http\Resources\AmbiencePointResource;
use App\Models\AmbiencePoint;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class AmbiencePointController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return AmbiencePointResource::collection(AmbiencePoint::query()->ordered()->get());
    }

    public function store(StoreAmbiencePoint $request): AmbiencePointResource
    {
        return new AmbiencePointResource(AmbiencePoint::query()->create($request->validated()));
    }

    public function update(UpdateAmbiencePoint $request, AmbiencePoint $ambiencePoint): AmbiencePointResource
    {
        $ambiencePoint->update($request->validated());

        return new AmbiencePointResource($ambiencePoint);
    }

    public function destroy(AmbiencePoint $ambiencePoint): Response
    {
        $ambiencePoint->delete();

        return response()->noContent();
    }
}

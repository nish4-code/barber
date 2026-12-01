<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreService;
use App\Http\Requests\Admin\UpdateService;
use App\Http\Resources\ServiceResource;
use App\Models\Service;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Validation\ValidationException;

class ServiceController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return ServiceResource::collection(Service::query()->ordered()->get());
    }

    public function store(StoreService $request): ServiceResource
    {
        return new ServiceResource(Service::query()->create($request->validated()));
    }

    public function update(UpdateService $request, Service $service): ServiceResource
    {
        $service->update($request->validated());

        return new ServiceResource($service);
    }

    public function destroy(Service $service): Response
    {
        if ($service->bookings()->exists()) {
            throw ValidationException::withMessages([
                'service' => 'Este servicio tiene reservas. Desactívalo en lugar de eliminarlo.',
            ]);
        }

        $service->delete();

        return response()->noContent();
    }
}

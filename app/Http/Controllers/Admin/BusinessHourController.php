<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateBusinessHours;
use App\Http\Resources\BusinessHourResource;
use App\Models\BusinessHour;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class BusinessHourController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return BusinessHourResource::collection(BusinessHour::query()->orderBy('day_of_week')->get());
    }

    public function update(UpdateBusinessHours $request): AnonymousResourceCollection
    {
        foreach ($request->validated('hours') as $hour) {
            $isClosed = (bool) $hour['is_closed'];

            BusinessHour::query()->updateOrCreate(
                ['day_of_week' => $hour['day_of_week']],
                [
                    'is_closed' => $isClosed,
                    'opens_at' => $isClosed ? null : $hour['opens_at'],
                    'closes_at' => $isClosed ? null : $hour['closes_at'],
                ],
            );
        }

        return $this->index();
    }
}

<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreNavLink;
use App\Http\Requests\Admin\UpdateNavLink;
use App\Http\Resources\NavLinkResource;
use App\Models\NavLink;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class NavLinkController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return NavLinkResource::collection(NavLink::query()->ordered()->get());
    }

    public function store(StoreNavLink $request): NavLinkResource
    {
        return new NavLinkResource(NavLink::query()->create($request->validated()));
    }

    public function update(UpdateNavLink $request, NavLink $navLink): NavLinkResource
    {
        $navLink->update($request->validated());

        return new NavLinkResource($navLink);
    }

    public function destroy(NavLink $navLink): Response
    {
        $navLink->delete();

        return response()->noContent();
    }
}

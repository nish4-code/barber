<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StorePortfolioItem;
use App\Http\Resources\PortfolioItemResource;
use App\Models\PortfolioItem;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class PortfolioItemController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return PortfolioItemResource::collection(PortfolioItem::query()->ordered()->get());
    }

    public function store(StorePortfolioItem $request): PortfolioItemResource
    {
        return new PortfolioItemResource(PortfolioItem::query()->create($request->validated()));
    }

    public function update(StorePortfolioItem $request, PortfolioItem $portfolioItem): PortfolioItemResource
    {
        $portfolioItem->update($request->validated());

        return new PortfolioItemResource($portfolioItem);
    }

    public function destroy(PortfolioItem $portfolioItem): Response
    {
        $portfolioItem->delete();

        return response()->noContent();
    }
}

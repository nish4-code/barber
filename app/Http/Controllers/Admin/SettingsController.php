<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateShopSettings;
use App\Http\Resources\ShopSettingResource;
use App\Models\ShopSetting;

class SettingsController extends Controller
{
    public function show(): ShopSettingResource
    {
        return new ShopSettingResource(ShopSetting::current());
    }

    public function update(UpdateShopSettings $request): ShopSettingResource
    {
        $settings = ShopSetting::current();
        $settings->update($request->validated());

        return new ShopSettingResource($settings);
    }
}

<?php

namespace App\Http\Controllers;

use App\Services\LandingPageContent;
use App\Support\TenantContext;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class LandingPageController extends Controller
{
    public function __invoke(Request $request, LandingPageContent $content): View|RedirectResponse
    {
        if (! app(TenantContext::class)->has()) {
            $platformHost = config('tenancy.platform_subdomain').'.'.config('tenancy.base_domain');

            if ($request->getHost() === $platformHost) {
                return redirect('/platform');
            }
        }

        return view('welcome', ['landing' => $content->build()]);
    }
}

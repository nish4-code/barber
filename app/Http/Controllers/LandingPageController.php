<?php

namespace App\Http\Controllers;

use App\Services\LandingPageContent;
use Illuminate\Contracts\View\View;

class LandingPageController extends Controller
{
    public function __invoke(LandingPageContent $content): View
    {
        return view('welcome', ['landing' => $content->build()]);
    }
}

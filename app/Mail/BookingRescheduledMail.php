<?php

namespace App\Mail;

use App\Models\Booking;
use App\Models\ShopSetting;
use Carbon\CarbonInterface;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class BookingRescheduledMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Booking $booking,
        public CarbonInterface $previousStartsAt,
        public ?ShopSetting $shop = null,
    ) {}

    public function envelope(): Envelope
    {
        $brand = $this->shop?->brand_full ?? config('app.name');

        return new Envelope(
            subject: "Tu reserva en {$brand} fue reprogramada",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.booking-rescheduled',
        );
    }
}

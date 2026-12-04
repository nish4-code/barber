import { Quote } from 'lucide-react';

export function SalonQuoteSection({ config }) {
    if (!config.quote) {
        return null;
    }

    return (
        <section className="mx-auto max-w-[1120px] px-4 py-16 md:py-24">
            <div className="relative overflow-hidden rounded-[36px] border border-cream/10 bg-surface px-6 py-14 text-center shadow-[0_24px_80px_rgba(51,39,45,0.08)] md:px-16 md:py-20">
                <div className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-blush/50 blur-3xl" aria-hidden="true" />
                <div className="pointer-events-none absolute -bottom-20 -left-10 size-52 rounded-full bg-sage/15 blur-3xl" aria-hidden="true" />

                <span className="relative inline-flex size-10 items-center justify-center rounded-full bg-copper/10 text-copper">
                    <Quote className="size-4" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <blockquote className="relative mx-auto mt-7 max-w-[760px] font-display text-[clamp(30px,4vw,50px)] leading-[1.08] font-medium text-cream">
                    {config.quote}
                </blockquote>
                <span className="relative mt-6 block font-sans text-[11px] font-medium tracking-[0.24em] text-stone-muted uppercase">
                    {config.quoteBy}
                </span>
            </div>
        </section>
    );
}

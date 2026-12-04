import { Sparkles } from 'lucide-react';

export function SalonIntro({ config }) {
    return (
        <section className="relative mx-auto max-w-[1120px] px-4 py-20 text-center md:py-28">
            <div className="mx-auto flex items-center justify-center gap-3 text-copper">
                <span className="h-px w-10 bg-copper/40" aria-hidden="true" />
                <Sparkles className="size-4" strokeWidth={1.5} aria-hidden="true" />
                <span className="font-sans text-[10px] font-medium tracking-[0.28em] uppercase">Rituales de belleza</span>
                <Sparkles className="size-4" strokeWidth={1.5} aria-hidden="true" />
                <span className="h-px w-10 bg-copper/40" aria-hidden="true" />
            </div>

            <h2 className="salon-reveal mx-auto mt-8 max-w-[820px] font-display text-[clamp(40px,5.5vw,78px)] leading-[0.98] font-medium tracking-[-0.02em] text-cream">
                Un momento
                <br />
                <em className="font-serif italic text-peach">para ti.</em>
            </h2>

            <p className="salon-reveal mx-auto mt-8 max-w-[640px] font-sans text-[17px] leading-[1.8] text-paper md:text-[18px]">
                {config.intro}
            </p>
        </section>
    );
}

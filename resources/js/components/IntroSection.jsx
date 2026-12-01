import { Sparkle } from 'lucide-react';

export function IntroSection({ config }) {
    return (
        <section className="mx-auto block max-w-[1480px] px-4 py-[95px] md:grid md:min-h-[490px] md:grid-cols-[1fr_1.15fr_1fr] md:items-center md:gap-[48px] md:px-6 lg:px-8 md:py-[145px]">
            <div className="mb-[35px] text-copper opacity-80 md:mb-0">
                <Sparkle className="size-[52px] fill-copper text-copper md:size-[76px]" strokeWidth={1.1} aria-hidden="true" />
            </div>
            <div>
                <span className="reveal-heading block font-sans text-[12px] font-medium tracking-[0.06em] text-copper uppercase">
                    NO ES SOLO UN CORTE
                </span>
                <h2 className="reveal-heading mt-[23px] font-display text-[clamp(51px,5vw,74px)] leading-[0.98] font-semibold tracking-[-0.02em]">
                    Un lugar para
                    <br />
                    <em className="font-serif font-normal italic tracking-normal text-peach">
                        volver.
                    </em>
                </h2>
            </div>
            <p className="mt-[34px] max-w-[310px] font-sans text-[18px] leading-[1.65] text-paper md:mt-0">
                {config.intro}
            </p>
        </section>
    );
}

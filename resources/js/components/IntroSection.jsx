import { Sparkle } from 'lucide-react';

export function IntroSection({ config }) {
    return (
        <section className="mx-auto block max-w-[1150px] px-[18px] py-[95px] md:grid md:min-h-[490px] md:grid-cols-[1fr_1.15fr_1fr] md:items-center md:gap-[48px] md:px-[35px] md:py-[145px]">
            <div className="mb-[35px] text-copper opacity-80 md:mb-0">
                <Sparkle className="size-[52px] fill-copper text-copper md:size-[76px]" strokeWidth={1.1} aria-hidden="true" />
            </div>
            <div>
                <span className="reveal-heading block font-mono text-[9px] tracking-[0.18em] text-copper uppercase">
                    NO ES SOLO UN CORTE
                </span>
                <h2 className="reveal-heading mt-[23px] font-display text-[clamp(51px,5vw,74px)] leading-[0.86] font-semibold tracking-[-0.09em]">
                    Un lugar para
                    <br />
                    <em className="font-serif font-normal italic tracking-[-0.08em] text-peach">
                        volver.
                    </em>
                </h2>
            </div>
            <p className="mt-[34px] max-w-[310px] font-serif text-[18px] leading-[1.45] italic text-paper md:mt-0">
                {config.intro}
            </p>
        </section>
    );
}

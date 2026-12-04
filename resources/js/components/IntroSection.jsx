import { Sparkle } from 'lucide-react';

export function IntroSection({ config }) {
    const portfolio = config.portfolio ?? [];

    return (
        <section className="mx-auto max-w-[1480px] px-4 py-[95px] md:px-6 md:py-[130px] lg:px-8">
            <div className="block md:grid md:grid-cols-[1fr_1.15fr_1fr] md:items-center md:gap-[48px]">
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
                <p className="mt-[34px] max-w-[340px] font-sans text-[18px] leading-[1.65] text-paper md:mt-0">
                    {config.intro}
                </p>
            </div>

            {portfolio.length > 0 && (
                <div className="mt-16 border-t border-cream/15 pt-14 md:mt-24">
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <span className="block font-sans text-[12px] font-medium tracking-[0.06em] text-copper uppercase">
                                RESULTADOS
                            </span>
                            <h3 className="mt-2 font-display text-[28px] leading-tight font-semibold tracking-[-0.02em] text-cream md:text-[36px]">
                                Trabajos recientes en la silla.
                            </h3>
                        </div>
                        <span className="font-sans text-[13px] text-stone-muted">
                            Precisión, degradado limpio y acabado a navaja.
                        </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-4">
                        {portfolio.map((item) => (
                            <figure
                                key={item.id}
                                className="group relative overflow-hidden border border-cream/15 bg-surface"
                            >
                                <div className="relative aspect-[3/4] overflow-hidden">
                                    <img
                                        src={item.image}
                                        alt={item.title}
                                        loading="lazy"
                                        className="size-full object-cover saturate-[1.1] transition-transform duration-700 group-hover:scale-105"
                                    />
                                    <div
                                        className="pointer-events-none absolute inset-0"
                                        style={{
                                            background: 'linear-gradient(0deg, rgba(27,19,16,.84) 0%, transparent 55%)',
                                        }}
                                    />
                                    <figcaption className="absolute inset-x-4 bottom-4">
                                        <span className="block font-sans text-[11px] font-medium tracking-[0.06em] text-copper uppercase">
                                            {item.category}
                                        </span>
                                        <span className="mt-1 block font-display text-[19px] leading-tight font-semibold text-cream">
                                            {item.title}
                                        </span>
                                    </figcaption>
                                </div>
                            </figure>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}

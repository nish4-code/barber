import { Sparkles } from 'lucide-react';

export function SalonIntro({ config }) {
    const portfolio = config.portfolio ?? [];

    return (
        <section className="relative mx-auto max-w-[1320px] px-4 py-20 md:px-8 md:py-28">
            <div className="text-center">
                <div className="mx-auto flex items-center justify-center gap-3 text-copper">
                    <span className="h-px w-10 bg-copper/40" aria-hidden="true" />
                    <Sparkles className="size-4" strokeWidth={1.5} aria-hidden="true" />
                    <span className="font-sans text-[10px] font-medium tracking-[0.28em] uppercase">
                        Rituales de belleza
                    </span>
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
            </div>

            {portfolio.length > 0 && (
                <div className="mt-14 md:mt-16">
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <span className="font-sans text-[10px] font-medium tracking-[0.28em] text-copper uppercase">
                                Resultados reales
                            </span>
                            <h3 className="mt-2 font-display text-[26px] leading-tight font-medium text-cream md:text-[34px]">
                                Trabajos que hablan por sí solos.
                            </h3>
                        </div>
                        <span className="font-sans text-[12px] text-stone-muted">
                            Cada acabado se diseña según tu estilo y textura.
                        </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
                        {portfolio.map((item, index) => (
                            <figure
                                key={item.id}
                                className={`salon-card group relative overflow-hidden rounded-[26px] border border-cream/10 bg-surface shadow-[0_24px_70px_rgba(51,39,45,0.12)] ${
                                    index % 2 === 1 ? 'lg:translate-y-6' : ''
                                }`}
                            >
                                <div className="relative aspect-[3/4] overflow-hidden">
                                    <img
                                        src={item.image}
                                        alt={item.title}
                                        loading="lazy"
                                        className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[rgba(47,35,39,0.72)] via-transparent to-transparent" />
                                    <figcaption className="absolute inset-x-3.5 bottom-3.5 rounded-2xl border border-white/20 bg-white/15 px-3.5 py-2.5 text-on-image backdrop-blur-md">
                                        <span className="block font-sans text-[9px] font-medium tracking-[0.22em] uppercase opacity-85">
                                            {item.category}
                                        </span>
                                        <span className="mt-0.5 block font-display text-[17px] leading-tight font-medium">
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

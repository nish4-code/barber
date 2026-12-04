import { ArrowUpRight, Check } from 'lucide-react';

export function SalonAmbience({ config, onNavigate }) {
    return (
        <section id="ambiente" className="relative overflow-hidden py-20 md:py-28">
            <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-4 md:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
                <div className="salon-image relative order-2 lg:order-1">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[32px_180px_32px_32px] border border-cream/10 shadow-[0_30px_90px_rgba(51,39,45,0.14)]">
                        <img
                            src={config.images.ambience}
                            alt="Detalle de un tratamiento de belleza"
                            className="h-full w-full object-cover saturate-[0.92]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(47,35,39,0.5)] via-transparent to-transparent" />
                        <div className="absolute inset-x-6 bottom-6">
                            <span className="font-sans text-[10px] font-medium tracking-[0.24em] text-on-image/80 uppercase">El detalle</span>
                            <p className="mt-2 max-w-[300px] font-display text-[28px] leading-tight font-medium text-on-image">
                                El cuidado se nota en lo pequeño.
                            </p>
                        </div>
                    </div>
                    <div className="absolute -top-3 -right-3 hidden size-24 rounded-full border border-copper/20 bg-blush/40 backdrop-blur md:block" aria-hidden="true" />
                </div>

                <div className="order-1 lg:order-2">
                    <span className="font-sans text-[10px] font-medium tracking-[0.28em] text-copper uppercase">El espacio</span>
                    <h2 className="salon-reveal mt-6 font-display text-[clamp(42px,5.5vw,76px)] leading-[0.94] font-medium tracking-[-0.02em] text-cream">
                        Manos que
                        <br />
                        <em className="font-serif italic text-peach">cuidan.</em>
                    </h2>
                    <p className="mt-6 max-w-[440px] font-sans text-[16px] leading-[1.8] text-paper md:text-[17px]">
                        {config.ambience}
                    </p>

                    <div className="mt-10 grid gap-3">
                        {config.ambiencePoints.map((point) => (
                            <div key={point.title} className="flex items-start gap-4 rounded-2xl border border-cream/10 bg-surface/70 p-4">
                                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-sage/15 text-sage">
                                    <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                                </span>
                                <div>
                                    <b className="block text-[14px] font-medium text-cream">{point.title}</b>
                                    <span className="mt-0.5 block font-sans text-[12px] text-stone-muted">{point.subtitle}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <a
                        href="#reservar"
                        onClick={(event) => onNavigate(event, '#reservar')}
                        className="mt-8 inline-flex items-center gap-2 rounded-full border border-cream/20 px-6 py-3 font-sans text-[12px] font-medium text-cream no-underline transition-colors duration-200 hover:border-copper hover:text-copper"
                    >
                        <span>Reservar mi momento</span>
                        <ArrowUpRight className="size-4 text-copper" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                </div>
            </div>
        </section>
    );
}

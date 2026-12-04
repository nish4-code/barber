import { ArrowDown, ArrowUpRight } from 'lucide-react';

export function SalonHero({ config, onNavigate }) {
    return (
        <section className="salon-hero salon-atmosphere relative overflow-hidden pt-28 pb-12 md:min-h-screen md:pt-40 md:pb-20">
            <div className="pointer-events-none absolute -top-24 right-[-10%] size-[420px] rounded-full bg-blush/60 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute bottom-[8%] left-[-12%] size-[360px] rounded-full bg-sage/15 blur-3xl" aria-hidden="true" />

            <div className="relative mx-auto grid max-w-[1320px] items-center gap-14 px-4 md:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
                <div className="salon-hero-copy">
                    <span className="salon-hero-kicker inline-flex items-center gap-3 font-sans text-[11px] font-medium tracking-[0.28em] text-copper uppercase">
                        <span className="h-px w-10 bg-copper/50" />
                        {config.category}
                    </span>

                    <h1 className="salon-hero-title mt-8 font-display text-[clamp(44px,9vw,118px)] leading-[0.88] font-medium tracking-[-0.02em] text-cream">
                        Belleza que
                        <br />
                        <em className="font-serif italic text-peach">se siente.</em>
                    </h1>

                    <p className="mt-8 max-w-[420px] font-sans text-[17px] leading-[1.75] text-paper md:text-[18px]">
                        Cabello, piel y bienestar. Un espacio para volver a ti, sin prisa y con el detalle que mereces.
                    </p>

                    <div className="salon-hero-actions mt-10 flex flex-wrap items-center gap-4">
                        <a
                            href="#reservar"
                            onClick={(event) => onNavigate(event, '#reservar')}
                            className="inline-flex items-center gap-3 rounded-full bg-copper px-7 py-4 text-[13px] font-medium text-on-accent no-underline transition-all duration-300 hover:-translate-y-0.5 hover:bg-copper-hover"
                        >
                            <span>Reservar cita</span>
                            <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
                        </a>
                        <a
                            href="#servicios"
                            onClick={(event) => onNavigate(event, '#servicios')}
                            className="inline-flex items-center gap-2 rounded-full border border-cream/20 px-6 py-4 text-[13px] font-medium text-cream no-underline transition-colors duration-200 hover:border-copper hover:text-copper"
                        >
                            <span>Ver servicios</span>
                        </a>
                    </div>

                    <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-cream/10 pt-6 font-sans text-[10px] font-medium tracking-[0.2em] text-stone-muted uppercase">
                        <span>{config.since}</span>
                        <span className="size-1 rounded-full bg-copper/60" aria-hidden="true" />
                        <span>{config.city}</span>
                        <span className="size-1 rounded-full bg-copper/60" aria-hidden="true" />
                        <span>{config.hours}</span>
                    </div>
                </div>

                <div className="salon-hero-frame relative mx-auto w-full max-w-[520px]">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-[220px_220px_32px_32px] border border-cream/10 bg-surface shadow-[0_40px_120px_rgba(51,39,45,0.18)]">
                        <img
                            src={config.images.hero}
                            alt="Interior y detalle del salón de belleza"
                            className="h-full w-full object-cover saturate-[0.92] contrast-[1.02]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(47,35,39,0.55)] via-transparent to-transparent" />
                        <div className="absolute inset-x-5 bottom-5 rounded-3xl border border-white/20 bg-white/15 p-4 text-on-image backdrop-blur-md">
                            <span className="font-sans text-[10px] font-medium tracking-[0.24em] uppercase opacity-80">Estilo de firma</span>
                            <p className="mt-1 font-display text-[24px] leading-tight font-medium">
                                Tu mejor versión, sin esfuerzo.
                            </p>
                        </div>
                    </div>
                    <div className="absolute top-10 -left-4 hidden rounded-full border border-cream/10 bg-surface/90 px-4 py-2 font-sans text-[10px] font-medium tracking-[0.22em] text-copper uppercase backdrop-blur md:block">
                        {config.city}
                    </div>
                </div>
            </div>

            <div className="relative mx-auto mt-14 flex max-w-[1320px] items-center justify-between px-4 md:mt-16 md:px-8">
                <span className="font-sans text-[10px] font-medium tracking-[0.3em] text-stone-muted uppercase">Desliza</span>
                <ArrowDown className="size-4 text-copper" strokeWidth={1.5} aria-hidden="true" />
            </div>
        </section>
    );
}

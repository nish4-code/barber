import { ArrowUpRight, Clock } from 'lucide-react';
import { ServiceIcon } from '../ServiceIcon';

export function SalonServices({ services, onSelectService }) {
    return (
        <section id="servicios" className="mx-auto max-w-[1320px] px-4 py-20 md:px-8 md:py-28">
            <div className="mx-auto max-w-[720px] text-center">
                <span className="font-sans text-[10px] font-medium tracking-[0.28em] text-copper uppercase">Nuestros servicios</span>
                <h2 className="salon-reveal mt-6 font-display text-[clamp(42px,5.5vw,76px)] leading-[0.94] font-medium tracking-[-0.02em] text-cream">
                    Cuidado a
                    <br />
                    <em className="font-serif italic text-peach">tu medida.</em>
                </h2>
                <p className="mx-auto mt-6 max-w-[480px] font-sans text-[15px] leading-[1.8] text-paper">
                    Cada servicio empieza con una consulta tranquila y termina con un acabado que se siente tuyo.
                </p>
            </div>

            <div className="mt-14 grid gap-5 md:grid-cols-2">
                {services.map((service) => (
                    <button
                        key={service.id}
                        type="button"
                        onClick={() => onSelectService(service.id)}
                        className="salon-card group relative flex cursor-pointer flex-col gap-6 rounded-[30px] border border-cream/10 bg-surface p-7 text-left text-cream shadow-[0_16px_50px_rgba(51,39,45,0.06)] transition-all duration-500 hover:-translate-y-1 hover:border-copper/40 hover:shadow-[0_26px_70px_rgba(51,39,45,0.12)] md:p-9"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <span className="flex size-14 items-center justify-center rounded-full border border-copper/20 bg-copper/10 text-copper">
                                <ServiceIcon name={service.icon} className="size-6" />
                            </span>
                            {service.featured && (
                                <span className="rounded-full bg-copper px-3 py-1 font-sans text-[10px] font-medium tracking-[0.18em] text-on-accent uppercase">
                                    Favorito
                                </span>
                            )}
                        </div>

                        <div>
                            <h3 className="font-display text-[32px] leading-none font-medium tracking-[-0.01em]">
                                {service.name}
                            </h3>
                            <p className="mt-3 max-w-[380px] font-sans text-[14px] leading-relaxed text-paper">
                                {service.detail}
                            </p>
                        </div>

                        <div className="mt-auto flex items-end justify-between gap-4 border-t border-cream/10 pt-5">
                            <span className="inline-flex items-center gap-2 font-sans text-[10px] font-medium tracking-[0.18em] text-stone-muted uppercase">
                                <Clock className="size-3.5 text-copper" strokeWidth={1.75} aria-hidden="true" />
                                {service.duration}
                            </span>
                            <div className="flex items-center gap-3">
                                <strong className="font-display text-[28px] font-medium tracking-[-0.01em]">
                                    {service.price}
                                </strong>
                                <span className="flex size-10 items-center justify-center rounded-full border border-cream/15 text-copper transition-colors duration-300 group-hover:border-copper group-hover:bg-copper group-hover:text-on-accent">
                                    <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
                                </span>
                            </div>
                        </div>
                    </button>
                ))}
            </div>
        </section>
    );
}

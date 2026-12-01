import { ArrowUpRight } from 'lucide-react';

export function ServicesSection({ services, onSelectService }) {
    return (
        <section
            id="servicios"
            className="mx-auto max-w-[1150px] px-[18px] pt-[55px] pb-[100px] md:px-[35px] md:pt-[80px] md:pb-[145px]"
        >
            <div className="mb-[32px] block md:mb-[55px] md:flex md:items-end md:justify-between">
                <div>
                    <span className="reveal-heading block font-mono text-[9px] tracking-[0.18em] text-copper uppercase">
                        LA CARTA
                    </span>
                    <h2 className="reveal-heading mt-[23px] font-display text-[clamp(51px,5vw,74px)] leading-[0.86] font-semibold tracking-[-0.09em]">
                        Cortes con
                        <br />
                        <em className="font-serif font-normal italic tracking-[-0.08em] text-peach">
                            carácter.
                        </em>
                    </h2>
                </div>
                <p className="mt-[25px] max-w-[180px] text-[11px] leading-[1.6] text-stone-dim md:mt-0">
                    Todos los servicios incluyen consulta, lavado y acabado.
                </p>
            </div>

            <div className="service-list border-t border-cream/20">
                {services.map((service, index) => (
                    <button
                        key={service.id}
                        type="button"
                        onClick={() => onSelectService(service.id)}
                        className={`service-line group grid w-full cursor-pointer grid-cols-[28px_1fr_48px_16px] items-center gap-[8px] border-0 border-b border-cream/20 py-[20px] text-left transition-all duration-300 md:grid-cols-[70px_1fr_100px_70px_25px] md:gap-[18px] md:py-[26px] ${
                            service.featured
                                ? 'bg-surface px-[8px] text-peach-soft md:px-[22px]'
                                : 'bg-transparent px-0 text-cream hover:bg-surface hover:px-[8px] hover:text-peach-soft md:px-[10px] md:hover:px-[22px]'
                        }`}
                    >
                        <span className="font-mono text-[9px] text-stone-muted md:text-[10px]">
                            {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="block">
                            <b className="flex flex-wrap items-center font-display text-[17px] font-semibold tracking-[-0.06em] md:text-[24px]">
                                <span>{service.name}</span>
                                {service.featured && (
                                    <i className="ml-[10px] border border-copper px-[6px] py-[4px] font-mono text-[8px] not-italic text-copper">
                                        favorito
                                    </i>
                                )}
                            </b>
                            <small className="mt-[6px] block text-[8px] text-stone-muted md:text-[10px]">
                                {service.detail}
                            </small>
                        </span>
                        <span className="hidden font-mono text-[10px] text-stone-muted md:inline">
                            {service.duration}
                        </span>
                        <strong className="font-display text-[20px] font-semibold tracking-[-0.08em] md:text-[27px]">
                            {service.price}
                        </strong>
                        <span className="flex justify-end text-copper">
                            <ArrowUpRight className="size-[18px] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.75} aria-hidden="true" />
                        </span>
                    </button>
                ))}
            </div>
        </section>
    );
}

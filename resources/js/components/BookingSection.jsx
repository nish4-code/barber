import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowUpRight, Sparkle } from 'lucide-react';
import { ServiceIcon } from './ServiceIcon';

export function BookingSection({
    config,
    selectedServiceId,
    isConfirmed,
    onChooseService,
    onConfirmBooking,
    onResetBooking,
}) {
    const confirmRef = useRef(null);
    const phoneHref = `tel:${config.phone.replace(/[^+0-9]/g, '')}`;
    const selectedService =
        config.services.find((service) => service.id === selectedServiceId) ?? config.services[0];
    const emailHref = `mailto:${config.email}?subject=${encodeURIComponent(
        `Reserva online — ${selectedService.name}`
    )}`;

    useEffect(() => {
        if (isConfirmed && confirmRef.current) {
            gsap.fromTo(
                confirmRef.current,
                { y: 20, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }
            );
        }
    }, [isConfirmed]);

    return (
        <section
            id="reservar"
            className="mx-auto block max-w-[1150px] border-t border-cream/20 px-[18px] pt-[90px] pb-[105px] md:grid md:grid-cols-2 md:items-center md:gap-[100px] md:px-[35px] md:pt-[135px] md:pb-[150px]"
        >
            <div className="mb-[45px] md:mb-0">
                <span className="reveal-heading block font-mono text-[9px] tracking-[0.18em] text-copper uppercase">
                    TU MOMENTO
                </span>
                <h2 className="reveal-heading mt-[23px] font-display text-[clamp(51px,5vw,74px)] leading-[0.86] font-semibold tracking-[-0.09em]">
                    Nos vemos
                    <br />
                    en la{' '}
                    <em className="font-serif font-normal italic tracking-[-0.08em] text-peach">
                        silla.
                    </em>
                </h2>
                <p className="my-[30px] max-w-[270px] font-serif text-[18px] leading-[1.45] italic text-paper">
                    Elige tu servicio y te guardamos un momento. Te esperamos con el café puesto.
                </p>
                <a
                    href={phoneHref}
                    className="inline-flex items-center gap-2.5 text-[12px] text-cream no-underline transition-colors duration-200 hover:text-copper"
                >
                    <span>{config.phone}</span>
                    <ArrowUpRight className="size-4 text-copper" strokeWidth={1.75} aria-hidden="true" />
                </a>
            </div>

            <div className="booking-card min-h-[400px] border border-cream/20 bg-surface p-[22px] md:min-h-[430px] md:p-[30px]">
                <div className="flex justify-between font-mono text-[9px] tracking-[0.14em] text-copper">
                    <span>RESERVA ONLINE</span>
                    <span>{isConfirmed ? '02 / 02' : '01 / 02'}</span>
                </div>

                <h3 className="mt-[35px] mb-[20px] font-display text-[25px] font-semibold tracking-[-0.07em] md:mt-[50px] md:mb-[25px] md:text-[31px]">
                    {isConfirmed ? 'Perfecto. Te guardamos sitio.' : '¿Qué hacemos hoy?'}
                </h3>

                {!isConfirmed ? (
                    <>
                        <div className="grid gap-[8px]">
                            {config.services.map((service) => {
                                const isActive = service.id === selectedServiceId;

                                return (
                                    <button
                                        key={service.id}
                                        type="button"
                                        onClick={() => onChooseService(service.id)}
                                        className={`grid cursor-pointer grid-cols-[35px_1fr_auto] items-center gap-[10px] border p-[12px] text-left text-cream transition-colors duration-200 ${
                                            isActive
                                                ? 'border-copper bg-copper/10'
                                                : 'border-cream/20 bg-transparent hover:border-cream/40'
                                        }`}
                                    >
                                        <span className="flex items-center justify-center text-copper">
                                            <ServiceIcon name={service.icon} className="size-[18px]" />
                                        </span>
                                        <span className="block">
                                            <b className="block text-[11px] font-bold">{service.name}</b>
                                            <small className="mt-[4px] block text-[9px] text-stone-muted">
                                                {service.price} · {service.duration.toLowerCase()}
                                            </small>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <button
                            type="button"
                            onClick={onConfirmBooking}
                            className="mt-[23px] inline-flex cursor-pointer items-center gap-[24px] border-0 bg-copper px-[19px] py-[16px] text-[11px] font-bold text-[#241512] transition-all duration-300 hover:-translate-y-1 hover:bg-copper-hover"
                        >
                            <span>Elegir horario</span>
                            <ArrowUpRight className="size-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                    </>
                ) : (
                    <div ref={confirmRef} className="pt-[54px] text-center">
                        <div className="flex justify-center text-copper">
                            <Sparkle className="size-9 fill-copper text-copper" strokeWidth={1.3} aria-hidden="true" />
                        </div>
                        <b className="mt-[18px] mb-[8px] block font-display text-[22px] font-semibold">
                            Tu elección está lista.
                        </b>
                        <small className="block text-[11px] text-stone-muted">
                            {selectedService.name} ({selectedService.price} · {selectedService.duration.toLowerCase()})
                        </small>
                        <small className="mt-1.5 block text-[11px] text-stone-muted">
                            Te llevamos al calendario para terminar la reserva.
                        </small>
                        <div className="mt-[22px] flex flex-col items-center gap-3">
                            <a
                                href={emailHref}
                                className="inline-flex cursor-pointer items-center gap-[24px] border-0 bg-copper px-[19px] py-[16px] text-[11px] font-bold text-[#241512] no-underline transition-all duration-300 hover:-translate-y-1 hover:bg-copper-hover"
                            >
                                <span>Continuar</span>
                                <ArrowUpRight className="size-4" strokeWidth={2} aria-hidden="true" />
                            </a>
                            <button
                                type="button"
                                onClick={onResetBooking}
                                className="cursor-pointer border-0 bg-transparent font-mono text-[9px] tracking-[0.12em] text-stone-muted uppercase transition-colors duration-200 hover:text-cream"
                            >
                                Cambiar servicio
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}

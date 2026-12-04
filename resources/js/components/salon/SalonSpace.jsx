import { ArrowUpRight, Clock, MapPin } from 'lucide-react';

export function SalonSpace({ config, onNavigate }) {
    return (
        <section id="casa" className="mx-auto max-w-[1320px] px-4 py-20 md:px-8 md:py-28">
            <div className="grid items-stretch gap-6 lg:grid-cols-[1.25fr_0.75fr]">
                <div className="relative min-h-[360px] overflow-hidden rounded-[32px] border border-cream/10 md:min-h-[560px]">
                    <img
                        src={config.images.space}
                        alt="Interior del salón de belleza"
                        className="absolute inset-0 h-full w-full object-cover saturate-[0.9]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[rgba(47,35,39,0.72)] via-[rgba(47,35,39,0.15)] to-transparent" />
                    <div className="absolute bottom-0 left-0 p-7 md:p-10">
                        <span className="font-sans text-[10px] font-medium tracking-[0.24em] text-on-image/80 uppercase">
                            {config.addressShort}
                        </span>
                        <h2 className="mt-3 max-w-[430px] font-display text-[clamp(42px,5vw,64px)] leading-[0.92] font-medium text-on-image">
                            Tu momento
                            <br />
                            <em className="font-serif italic">te espera.</em>
                        </h2>
                    </div>
                </div>

                <div className="flex flex-col justify-between rounded-[32px] border border-cream/10 bg-surface p-7 md:p-9">
                    <div>
                        <span className="font-sans text-[10px] font-medium tracking-[0.28em] text-copper uppercase">Nuestro espacio</span>
                        <p className="mt-6 font-sans text-[15px] leading-[1.8] text-paper">{config.space}</p>
                    </div>

                    <div className="mt-10 grid gap-5 border-t border-cream/10 pt-6">
                        <div className="flex gap-3">
                            <MapPin className="mt-0.5 size-4 shrink-0 text-copper" strokeWidth={1.6} aria-hidden="true" />
                            <div>
                                <span className="font-sans text-[10px] font-medium tracking-[0.2em] text-stone-muted uppercase">Encuéntranos</span>
                                <p className="mt-1 font-sans text-[13px] leading-relaxed text-cream">
                                    {config.addressLines.map((line, index) => (
                                        <span key={line}>
                                            {line}
                                            {index < config.addressLines.length - 1 && <br />}
                                        </span>
                                    ))}
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <Clock className="mt-0.5 size-4 shrink-0 text-copper" strokeWidth={1.6} aria-hidden="true" />
                            <div>
                                <span className="font-sans text-[10px] font-medium tracking-[0.2em] text-stone-muted uppercase">Horario</span>
                                <p className="mt-1 font-sans text-[13px] leading-relaxed text-cream">
                                    {config.hoursLines.map((line, index) => (
                                        <span key={line}>
                                            {line}
                                            {index < config.hoursLines.length - 1 && <br />}
                                        </span>
                                    ))}
                                </p>
                            </div>
                        </div>
                    </div>

                    <a
                        href="#reservar"
                        onClick={(event) => onNavigate(event, '#reservar')}
                        className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-copper px-6 py-3.5 font-sans text-[12px] font-medium text-on-accent no-underline transition-colors duration-200 hover:bg-copper-hover"
                    >
                        <span>Reservar cita</span>
                        <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                </div>
            </div>
        </section>
    );
}

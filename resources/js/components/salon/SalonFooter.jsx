import { ArrowUpRight, AtSign, Clock, Flower2, Mail, MapPin, Phone } from 'lucide-react';

export function SalonFooter({ config }) {
    const phoneHref = `tel:${config.phone.replace(/[^+0-9]/g, '')}`;

    return (
        <footer className="mx-auto max-w-[1320px] px-4 pt-8 pb-10 md:px-8">
            <div className="grid gap-10 border-t border-cream/10 pt-12 md:grid-cols-[1.3fr_1fr_1fr]">
                <div>
                    <div className="flex items-center gap-3 font-display text-[24px] leading-none font-semibold text-cream">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-copper/30 bg-copper/10 text-copper">
                            <Flower2 className="size-4" strokeWidth={1.5} aria-hidden="true" />
                        </span>
                        <span>
                            {config.brandTop} <em className="not-italic text-copper">{config.brandBottom}</em>
                        </span>
                    </div>
                    <p className="mt-5 max-w-[300px] font-sans text-[13px] leading-[1.8] text-paper">
                        {config.category}
                    </p>
                    <a
                        href="#reservar"
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-copper px-5 py-3 font-sans text-[10px] font-medium tracking-[0.16em] text-on-accent uppercase no-underline transition-colors duration-200 hover:bg-copper-hover"
                    >
                        <span>Reservar cita</span>
                        <ArrowUpRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                </div>

                <div>
                    <span className="font-sans text-[10px] font-medium tracking-[0.24em] text-copper uppercase">Ven a vernos</span>
                    <ul className="mt-5 grid gap-4 font-sans text-[13px] leading-relaxed text-paper">
                        <li className="flex gap-3">
                            <MapPin className="mt-0.5 size-4 shrink-0 text-copper" strokeWidth={1.6} aria-hidden="true" />
                            <span>
                                {config.addressLines.map((line, index) => (
                                    <span key={line}>
                                        {line}
                                        {index < config.addressLines.length - 1 && <br />}
                                    </span>
                                ))}
                            </span>
                        </li>
                        <li className="flex gap-3">
                            <Clock className="mt-0.5 size-4 shrink-0 text-copper" strokeWidth={1.6} aria-hidden="true" />
                            <span>
                                {config.hoursLines.map((line, index) => (
                                    <span key={line}>
                                        {line}
                                        {index < config.hoursLines.length - 1 && <br />}
                                    </span>
                                ))}
                            </span>
                        </li>
                    </ul>
                </div>

                <div>
                    <span className="font-sans text-[10px] font-medium tracking-[0.24em] text-copper uppercase">Hablemos</span>
                    <ul className="mt-5 grid gap-4 font-sans text-[13px] text-paper">
                        <li>
                            <a href={`mailto:${config.email}`} className="flex items-center gap-3 no-underline transition-colors hover:text-copper">
                                <Mail className="size-4 shrink-0 text-copper" strokeWidth={1.6} aria-hidden="true" />
                                <span>{config.email}</span>
                            </a>
                        </li>
                        <li className="flex items-center gap-3">
                            <AtSign className="size-4 shrink-0 text-copper" strokeWidth={1.6} aria-hidden="true" />
                            <span>{config.instagram}</span>
                        </li>
                        <li>
                            <a href={phoneHref} className="flex items-center gap-3 no-underline transition-colors hover:text-copper">
                                <Phone className="size-4 shrink-0 text-copper" strokeWidth={1.6} aria-hidden="true" />
                                <span>{config.phone}</span>
                            </a>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="mt-12 flex flex-col gap-2 border-t border-cream/10 pt-6 font-sans text-[11px] text-stone-muted sm:flex-row sm:items-center sm:justify-between">
                <span>© {config.brandFull} {config.year}</span>
                <span className="tracking-[0.2em] uppercase">{config.city}</span>
            </div>
        </footer>
    );
}

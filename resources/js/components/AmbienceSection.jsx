import { ArrowUpRight } from 'lucide-react';

export function AmbienceSection({ config, onNavigate }) {
    return (
        <section
            id="ambiente"
            className="mx-auto flex max-w-[1480px] flex-col gap-[45px] px-4 pt-[50px] pb-[105px] md:grid md:grid-cols-[1fr_0.85fr] md:items-center md:gap-[105px] md:px-6 lg:px-8 md:pt-[90px] md:pb-[155px]"
        >
            <div className="team-photo relative h-[430px] w-full overflow-hidden md:h-[590px]">
                <img
                    src={config.images.ambience}
                    alt="Detalle de un corte y barba recién terminados"
                    className="h-full w-full object-cover saturate-[1.2] contrast-[1.05] brightness-[1.05]"
                />
                <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background: 'linear-gradient(0deg, rgba(36,24,18,.5), transparent 45%)',
                    }}
                />
                <span className="absolute bottom-[25px] left-[23px] z-[1] font-display text-[23px] leading-[1.05] font-semibold tracking-[-0.02em] text-cream md:text-[29px]">
                    EL OFICIO
                    <br />
                    SE NOTA
                    <br />
                    EN EL DETALLE
                </span>
            </div>

            <div>
                <span className="reveal-heading block font-sans text-[12px] font-medium tracking-[0.06em] text-copper uppercase">
                    EL AMBIENTE
                </span>
                <h2 className="reveal-heading mt-[23px] font-display text-[clamp(51px,5vw,74px)] leading-[0.98] font-semibold tracking-[-0.02em]">
                    Manos
                    <br />
                    que{' '}
                    <em className="font-serif font-normal italic tracking-normal text-peach">
                        saben.
                    </em>
                </h2>
                <p className="my-[32px] max-w-[340px] font-sans text-[16px] leading-[1.65] text-paper md:text-[18px]">
                    {config.ambience}
                </p>

                <div className="mt-[40px] border-t border-cream/20">
                    {config.ambiencePoints.map((point) => (
                        <div
                            key={point.title}
                            className="flex items-center justify-between border-b border-cream/20 py-[15px]"
                        >
                            <b className="text-[13px] font-bold text-cream">{point.title}</b>
                            <span className="font-sans text-[12px] font-medium text-stone-muted">
                                {point.subtitle}
                            </span>
                        </div>
                    ))}
                </div>

                <a
                    href="#reservar"
                    onClick={(event) => onNavigate(event, '#reservar')}
                    className="mt-[28px] inline-flex items-center gap-2.5 text-[13px] text-cream no-underline transition-colors duration-200 hover:text-copper"
                >
                    <span>Encontrar mi momento</span>
                    <ArrowUpRight className="size-4 text-copper" strokeWidth={1.75} aria-hidden="true" />
                </a>
            </div>
        </section>
    );
}

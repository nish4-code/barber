import { ArrowUpRight } from 'lucide-react';

export function AmbienceSection({ config, onNavigate }) {
    return (
        <section
            id="ambiente"
            className="mx-auto flex max-w-[1150px] flex-col gap-[45px] px-[18px] pt-[50px] pb-[105px] md:grid md:grid-cols-[1fr_0.85fr] md:items-center md:gap-[105px] md:px-[35px] md:pt-[90px] md:pb-[155px]"
        >
            <div className="team-photo relative h-[430px] w-full overflow-hidden md:h-[590px]">
                <img
                    src={config.images.ambience}
                    alt="Detalle de un corte y barba recién terminados"
                    className="h-full w-full object-cover saturate-[0.7] sepia-[0.12]"
                />
                <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background: 'linear-gradient(0deg, rgba(23,17,15,.7), transparent 55%)',
                    }}
                />
                <span className="absolute bottom-[25px] left-[23px] z-[1] font-display text-[23px] leading-[0.88] font-semibold tracking-[-0.08em] text-cream md:text-[29px]">
                    EL OFICIO
                    <br />
                    SE NOTA
                    <br />
                    EN EL DETALLE
                </span>
            </div>

            <div>
                <span className="reveal-heading block font-mono text-[9px] tracking-[0.18em] text-copper uppercase">
                    EL AMBIENTE
                </span>
                <h2 className="reveal-heading mt-[23px] font-display text-[clamp(51px,5vw,74px)] leading-[0.86] font-semibold tracking-[-0.09em]">
                    Manos
                    <br />
                    que{' '}
                    <em className="font-serif font-normal italic tracking-[-0.08em] text-peach">
                        saben.
                    </em>
                </h2>
                <p className="my-[32px] max-w-[340px] font-serif text-[16px] leading-[1.45] italic text-paper md:text-[18px]">
                    {config.ambience}
                </p>

                <div className="mt-[40px] border-t border-cream/20">
                    {config.ambiencePoints.map((point) => (
                        <div
                            key={point.title}
                            className="flex items-center justify-between border-b border-cream/20 py-[15px]"
                        >
                            <b className="text-[12px] font-bold text-cream">{point.title}</b>
                            <span className="font-mono text-[10px] text-stone-muted">
                                {point.subtitle}
                            </span>
                        </div>
                    ))}
                </div>

                <a
                    href="#reservar"
                    onClick={(event) => onNavigate(event, '#reservar')}
                    className="mt-[28px] inline-flex items-center gap-2.5 text-[12px] text-cream no-underline transition-colors duration-200 hover:text-copper"
                >
                    <span>Encontrar mi momento</span>
                    <ArrowUpRight className="size-4 text-copper" strokeWidth={1.75} aria-hidden="true" />
                </a>
            </div>
        </section>
    );
}

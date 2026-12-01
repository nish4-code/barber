import { ArrowDown, ArrowUpRight } from 'lucide-react';

export function HeroSection({ config, onNavigate }) {
    return (
        <section className="shop-hero relative h-screen min-h-[720px] overflow-hidden bg-ink-deep md:min-h-[680px]">
            <div className="shop-hero-image absolute inset-0">
                <img
                    src={config.images.hero}
                    alt="Barbero terminando un corte"
                    className="h-full w-full object-cover object-[42%_center] saturate-[1.2] contrast-[1.06] brightness-[1.05] md:object-center"
                />
                <div
                    className="absolute inset-0"
                    style={{
                        background:
                            'linear-gradient(90deg, rgba(36,24,18,.7) 0%, rgba(36,24,18,.18) 46%, rgba(36,24,18,0) 100%), linear-gradient(0deg, rgba(36,24,18,.5), transparent 40%), linear-gradient(180deg, rgba(36,24,18,.45) 0%, transparent 20%)',
                    }}
                />
            </div>

            <div className="shop-hero-copy absolute inset-x-4 top-[54%] z-[2] -translate-y-[42%] md:right-auto md:left-[max(1.5rem,calc((100vw-1480px)/2+2rem))] md:top-1/2">
                <span className="shop-kicker block font-sans text-[12px] font-medium tracking-[0.06em] text-copper uppercase">
                    {config.category}
                </span>
                <h1 className="mt-[28px] mb-[32px] font-display text-[65px] leading-[0.95] font-semibold tracking-[-0.02em] md:text-[clamp(67px,9vw,135px)]">
                    El corte
                    <br />
                    que{' '}
                    <em className="font-serif font-normal italic tracking-normal text-peach">
                        te queda.
                    </em>
                </h1>
                <p className="mb-[30px] font-sans text-[17px] text-paper">
                    Buenos cortes. Buen café. Ninguna prisa.
                </p>
                <a
                    href="#reservar"
                    onClick={(event) => onNavigate(event, '#reservar')}
                    className="shop-button inline-flex cursor-pointer items-center gap-[24px] border-0 bg-copper px-[19px] py-[16px] text-[12px] font-bold text-[#241512] no-underline transition-all duration-300 hover:-translate-y-1 hover:bg-copper-hover"
                >
                    <span>Reservar una silla</span>
                    <ArrowUpRight className="size-4" strokeWidth={2} aria-hidden="true" />
                </a>
            </div>

            <div className="absolute top-1/2 right-[16px] z-[2] rotate-180 font-sans text-[11px] font-medium tracking-[0.05em] text-paper opacity-70 [writing-mode:vertical-rl] md:right-[max(1.5rem,calc((100vw-1480px)/2+2rem))] md:text-[13px]">
                <span className="py-3 text-copper">{config.brandFull}</span>{' '}
                <span className="py-3 text-copper">·</span>{' '}
                <span className="py-3 text-copper">{config.since}</span>
            </div>

            <div className="absolute bottom-[26px] left-4 z-[2] font-sans text-[12px] font-medium tracking-[0.05em] text-paper md:left-[max(1.5rem,calc((100vw-1480px)/2+2rem))]">
                <span>SCROLL</span>
                <ArrowDown className="mt-[7px] size-4 text-copper" strokeWidth={1.75} aria-hidden="true" />
            </div>
        </section>
    );
}

export function SpaceSection({ config }) {
    return (
        <section
            id="casa"
            className="mx-auto flex max-w-[1480px] flex-col items-stretch gap-[30px] px-4 pb-[105px] md:grid md:grid-cols-[1.5fr_0.5fr] md:items-end md:gap-[25px] md:px-6 lg:px-8 md:pb-[150px]"
        >
            <div className="space-image relative h-[350px] overflow-hidden md:h-[550px]">
                <img
                    src={config.images.space}
                    alt="Interior de una barbería premium"
                    className="h-full w-full object-cover saturate-[1.2] contrast-[1.05] brightness-[1.05]"
                />
                <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background: 'linear-gradient(0deg, rgba(36,24,18,.72) 0%, rgba(36,24,18,.18) 36%, transparent 58%)',
                    }}
                />
                <div className="absolute bottom-[23px] left-[25px] z-[1]">
                    <span className="font-sans text-[12px] font-medium tracking-[0.06em] text-copper">
                        {config.addressShort}
                    </span>
                    <b className="mt-[12px] block font-display text-[32px] leading-[0.98] font-semibold tracking-[-0.02em] text-cream md:text-[43px]">
                        Tu silla
                        <br />
                        te espera.
                    </b>
                </div>
            </div>

            <div className="pb-[12px]">
                <span className="reveal-heading block font-sans text-[12px] font-medium tracking-[0.06em] text-copper uppercase">
                    LA CASA
                </span>
                <p className="mt-[25px] mb-[30px] font-sans text-[16px] leading-[1.65] text-paper md:mt-[30px] md:mb-[55px] md:text-[18px]">
                    {config.space}
                </p>
                <span className="block font-sans text-[12px] font-medium leading-[1.65] text-stone-muted">
                    {config.hoursLines.map((line, index) => (
                        <span key={line}>
                            {line}
                            {index < config.hoursLines.length - 1 && <br />}
                        </span>
                    ))}
                </span>
            </div>
        </section>
    );
}

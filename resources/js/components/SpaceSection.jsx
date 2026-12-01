export function SpaceSection({ config }) {
    return (
        <section
            id="casa"
            className="mx-auto flex max-w-[1150px] flex-col items-stretch gap-[30px] px-[18px] pb-[105px] md:grid md:grid-cols-[1.5fr_0.5fr] md:items-end md:gap-[25px] md:px-[35px] md:pb-[150px]"
        >
            <div className="space-image relative h-[350px] overflow-hidden md:h-[550px]">
                <img
                    src={config.images.space}
                    alt="Interior de una barbería premium"
                    className="h-full w-full object-cover saturate-[0.65] sepia-[0.15]"
                />
                <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background: 'linear-gradient(0deg, rgba(23,17,15,.86) 0%, rgba(23,17,15,.32) 38%, transparent 62%)',
                    }}
                />
                <div className="absolute bottom-[23px] left-[25px] z-[1]">
                    <span className="font-mono text-[9px] tracking-[0.15em] text-copper">
                        {config.addressShort}
                    </span>
                    <b className="mt-[12px] block font-display text-[32px] leading-[0.86] font-semibold tracking-[-0.09em] text-cream md:text-[43px]">
                        Tu silla
                        <br />
                        te espera.
                    </b>
                </div>
            </div>

            <div className="pb-[12px]">
                <span className="reveal-heading block font-mono text-[9px] tracking-[0.18em] text-copper uppercase">
                    LA CASA
                </span>
                <p className="mt-[25px] mb-[30px] font-serif text-[16px] leading-[1.45] italic text-paper md:mt-[30px] md:mb-[55px] md:text-[18px]">
                    {config.space}
                </p>
                <span className="block font-mono text-[10px] leading-[1.65] text-stone-muted">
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

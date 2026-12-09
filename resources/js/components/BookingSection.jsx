import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
    ArrowLeft,
    ArrowRight,
    CalendarDays,
    Check,
    ChevronLeft,
    ChevronRight,
    Clock,
    LoaderCircle,
    Phone,
    Scissors,
    Sparkles,
    Wallet,
} from 'lucide-react';
import { ServiceIcon } from './ServiceIcon';
import { apiGet, apiPost } from '../lib/api';
import { resolveDesignContent } from '../lib/designContent';

const DAYS_AHEAD = 28;
const VISIBLE_DAYS = 7;

const steps = [
    { id: 'service', label: 'Servicio' },
    { id: 'schedule', label: 'Horario' },
    { id: 'details', label: 'Tus datos' },
];

const toDateKey = (date) => {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${date.getFullYear()}-${month}-${day}`;
};

const buildDays = () =>
    Array.from({ length: DAYS_AHEAD }, (_, offset) => {
        const date = new Date();
        date.setDate(date.getDate() + offset);

        return {
            key: toDateKey(date),
            dayOfWeek: date.getDay(),
            weekday: date.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '').toUpperCase(),
            dayNumber: date.getDate(),
            month: date.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '').toUpperCase(),
            isToday: offset === 0,
        };
    });

const formatLongDate = (dateKey) =>
    new Date(`${dateKey}T00:00:00`).toLocaleDateString('es-ES', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    });

function Stepper({ currentIndex, onGoTo }) {
    return (
        <ol className="flex items-center gap-2 md:gap-3">
            {steps.map((step, index) => {
                const isDone = index < currentIndex;
                const isCurrent = index === currentIndex;

                return (
                    <li key={step.id} className="flex flex-1 items-center gap-2 md:gap-3">
                        <button
                            type="button"
                            disabled={!isDone}
                            onClick={() => onGoTo(step.id)}
                            className={`flex items-center gap-2 border-0 bg-transparent p-0 ${isDone ? 'cursor-pointer' : 'cursor-default'}`}
                        >
                            <span
                                className={`flex size-7 shrink-0 items-center justify-center rounded-full border font-sans text-[12px] font-medium transition-colors duration-300 ${
                                    isDone
                                        ? 'border-copper bg-copper text-on-accent'
                                        : isCurrent
                                          ? 'border-copper text-copper'
                                          : 'border-cream/20 text-stone-muted'
                                }`}
                            >
                                {isDone ? <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" /> : index + 1}
                            </span>
                            <span
                                className={`hidden font-sans text-[12px] font-medium tracking-[0.06em] uppercase sm:inline ${
                                    isCurrent ? 'text-cream' : 'text-stone-muted'
                                }`}
                            >
                                {step.label}
                            </span>
                        </button>
                        {index < steps.length - 1 && (
                            <span className={`h-px flex-1 ${isDone ? 'bg-copper' : 'bg-cream/15'}`} />
                        )}
                    </li>
                );
            })}
        </ol>
    );
}

function SummaryRow({ icon: Icon, label, value, isPlaceholder }) {
    return (
        <div className="flex items-start gap-3 border-b border-cream/10 py-4 last:border-0">
            <Icon className="mt-0.5 size-4 shrink-0 text-copper" strokeWidth={1.6} aria-hidden="true" />
            <div className="grid gap-1">
                <span className="font-sans text-[12px] font-medium tracking-[0.05em] text-stone-muted uppercase">{label}</span>
                <span className={`text-[13px] capitalize ${isPlaceholder ? 'text-stone-faint' : 'text-cream'}`}>
                    {value}
                </span>
            </div>
        </div>
    );
}

export function BookingSection({ config, design = 'barber', selectedServiceId, onChooseService }) {
    const copy = resolveDesignContent(design);
    const isSalon = design === 'salon';
    const isMinimal = design === 'minimal';
    const isBold = design === 'bold';
    const isStacked = isMinimal || isBold;
    const cardShape = isSalon ? 'rounded-[30px]' : '';
    const optionShape = isSalon ? 'rounded-2xl' : '';
    const controlShape = isSalon ? 'rounded-xl' : '';
    const headingClass = isMinimal
        ? 'font-light tracking-[-0.03em]'
        : isBold
          ? 'font-black uppercase tracking-[-0.01em]'
          : 'font-semibold tracking-[-0.02em]';
    const primaryButtonClass = `inline-flex cursor-pointer items-center justify-center gap-3 border-0 bg-copper px-6 py-4 text-[13px] font-bold text-on-accent transition-all duration-300 hover:-translate-y-0.5 hover:bg-copper-hover disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-cream/10 disabled:text-stone-muted ${isSalon ? 'rounded-full px-7' : ''} ${isBold ? 'px-8 tracking-[0.14em] uppercase' : ''} ${isMinimal ? 'tracking-[0.16em] uppercase' : ''}`;
    const ghostButtonClass = `inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent px-1 py-2 font-sans text-[12px] font-medium tracking-[0.06em] text-stone-muted uppercase transition-colors duration-200 hover:text-cream ${isSalon ? 'rounded-full px-4' : ''}`;
    const inputClass = isMinimal
        ? 'w-full border-0 border-b border-cream/25 bg-transparent px-0 py-3 text-[13px] text-cream outline-none transition-colors duration-200 placeholder:text-stone-muted focus:border-copper'
        : isBold
          ? 'w-full border-2 border-cream/20 bg-ink/60 px-4 py-3.5 text-[13px] font-medium text-cream outline-none transition-colors duration-200 placeholder:text-stone-muted focus:border-copper'
          : `w-full border border-cream/20 bg-ink/40 px-4 py-3.5 text-[13px] text-cream outline-none transition-colors duration-200 placeholder:text-stone-muted focus:border-copper ${isSalon ? 'rounded-2xl' : ''}`;
    const sectionClass = isMinimal
        ? 'relative scroll-mt-20 border-t border-cream/15 bg-transparent'
        : isBold
          ? 'relative scroll-mt-20 border-t-2 border-copper bg-ink-deep'
          : 'relative scroll-mt-20 border-t border-cream/20 bg-gradient-to-b from-ink via-ink-deep to-ink';
    const cardClass = isMinimal
        ? 'booking-card grid border border-cream/15 bg-surface/40'
        : isBold
          ? 'booking-card grid border-2 border-copper bg-ink-deep shadow-[0_30px_90px_rgba(0,0,0,0.5)]'
          : `booking-card grid border border-cream/20 bg-surface lg:grid-cols-[0.88fr_1.42fr] ${cardShape} ${isSalon ? 'overflow-hidden shadow-[0_24px_70px_rgba(51,39,45,0.12)]' : 'shadow-[0_30px_80px_rgba(0,0,0,0.35)]'}`;
    const [step, setStep] = useState('service');
    const [weekStart, setWeekStart] = useState(0);
    const [selectedDate, setSelectedDate] = useState(null);
    const [selectedTime, setSelectedTime] = useState(null);
    const [slots, setSlots] = useState([]);
    const [isLoadingSlots, setIsLoadingSlots] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [customer, setCustomer] = useState({ customer_name: '', customer_phone: '', customer_email: '', notes: '' });
    const [loyaltyInfo, setLoyaltyInfo] = useState(null);
    const [confirmedBooking, setConfirmedBooking] = useState(null);
    const sectionRef = useRef(null);
    const stepsContainerRef = useRef(null);
    const panelRef = useRef(null);
    const hasChangedStepRef = useRef(false);

    const days = useMemo(buildDays, []);
    const visibleDays = days.slice(weekStart, weekStart + VISIBLE_DAYS);
    const phoneHref = `tel:${config.phone.replace(/[^+0-9]/g, '')}`;
    const selectedService = config.services.find((service) => service.id === selectedServiceId) ?? config.services[0];
    const stepIndex = Math.max(0, steps.findIndex((item) => item.id === step));
    const isOpenDay = (day) =>
        config.openDays.includes(day.dayOfWeek) && !(config.blockedDates ?? []).includes(day.key);

    const groupedSlots = useMemo(
        () => [
            { label: copy.morning, items: slots.filter((slot) => Number(slot.split(':')[0]) < 14) },
            { label: copy.afternoon, items: slots.filter((slot) => Number(slot.split(':')[0]) >= 14) },
        ].filter((group) => group.items.length > 0),
        [slots, copy.morning, copy.afternoon]
    );

    useEffect(() => {
        if (panelRef.current) {
            gsap.fromTo(panelRef.current, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' });
        }

        if (hasChangedStepRef.current) {
            const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
            const scrollTarget = isDesktop ? sectionRef.current : stepsContainerRef.current ?? sectionRef.current;

            scrollTarget?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
            hasChangedStepRef.current = true;
        }
    }, [step]);

    useEffect(() => {
        if (step !== 'schedule' || !selectedDate || !selectedService) {
            return undefined;
        }

        let isCancelled = false;
        setIsLoadingSlots(true);
        setSelectedTime(null);
        setErrorMessage('');

        apiGet(`/api/v1/availability?service_id=${selectedService.id}&date=${selectedDate}`)
            .then((payload) => {
                if (!isCancelled) {
                    setSlots(payload.data.slots);
                }
            })
            .catch((error) => {
                if (!isCancelled) {
                    setSlots([]);
                    setErrorMessage(error.message);
                }
            })
            .finally(() => {
                if (!isCancelled) {
                    setIsLoadingSlots(false);
                }
            });

        return () => {
            isCancelled = true;
        };
    }, [step, selectedDate, selectedService]);

    useEffect(() => {
        const digits = customer.customer_phone.replace(/\D/g, '');

        if (step !== 'details' || digits.length < 7) {
            setLoyaltyInfo(null);
            return undefined;
        }

        let isCancelled = false;
        const timeoutId = setTimeout(() => {
            apiGet(`/api/v1/loyalty/check?phone=${encodeURIComponent(customer.customer_phone)}`)
                .then((payload) => {
                    if (!isCancelled) {
                        setLoyaltyInfo(payload.data);
                    }
                })
                .catch(() => {
                    if (!isCancelled) {
                        setLoyaltyInfo(null);
                    }
                });
        }, 400);

        return () => {
            isCancelled = true;
            clearTimeout(timeoutId);
        };
    }, [customer.customer_phone, step]);

    const goToSchedule = () => {
        if (!selectedDate) {
            const firstOpenDay = days.find(isOpenDay);
            setSelectedDate(firstOpenDay?.key ?? null);
        }

        setErrorMessage('');
        setStep('schedule');
    };

    const goToStep = (stepId) => {
        setErrorMessage('');
        setStep(stepId);
    };

    const updateCustomerField = (field) => (event) => {
        setCustomer((previous) => ({ ...previous, [field]: event.target.value }));
    };

    const submitBooking = async (event) => {
        event.preventDefault();
        setIsSubmitting(true);
        setErrorMessage('');

        try {
            const payload = await apiPost('/api/v1/bookings', {
                service_id: selectedService.id,
                date: selectedDate,
                time: selectedTime,
                customer_name: customer.customer_name,
                customer_phone: customer.customer_phone,
                customer_email: customer.customer_email || null,
                notes: customer.notes || null,
            });

            setConfirmedBooking(payload.data);
            setStep('done');
        } catch (error) {
            setErrorMessage(error.message);

            if (error.errors?.time) {
                setSelectedTime(null);
                setStep('schedule');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const restartBooking = () => {
        setStep('service');
        setSelectedDate(null);
        setSelectedTime(null);
        setSlots([]);
        setWeekStart(0);
        setConfirmedBooking(null);
        setLoyaltyInfo(null);
        setErrorMessage('');
        setCustomer({ customer_name: '', customer_phone: '', customer_email: '', notes: '' });
    };

    const dateSummary = selectedDate ? formatLongDate(selectedDate) : copy.placeholder;
    const timeSummary = selectedTime ?? copy.placeholder;
    const numericServicePrice = selectedService
        ? Number(String(selectedService.price).replace(/[^0-9.]/g, ''))
        : 0;
    const currencyPrefix = selectedService
        ? String(selectedService.price).replace(/[0-9.,\s]+/g, '') || 'S/'
        : 'S/';
    const activeDiscountPercent = loyaltyInfo?.qualifies_for_discount ? loyaltyInfo.discount_percent : 0;
    const discountedPrice =
        activeDiscountPercent > 0 && numericServicePrice > 0
            ? (numericServicePrice * (1 - activeDiscountPercent / 100)).toFixed(2).replace(/\.00$/, '')
            : null;
    const totalSummary = selectedService
        ? discountedPrice
            ? `${currencyPrefix} ${discountedPrice} (-${activeDiscountPercent}%) · ${selectedService.duration.toLowerCase()}`
            : `${selectedService.price} · ${selectedService.duration.toLowerCase()}`
        : copy.placeholder;

    return (
        <section
            id="reservar"
            ref={sectionRef}
            className={sectionClass}
        >
            <div className={`mx-auto max-w-[1480px] px-4 md:px-6 lg:px-8 ${isBold ? 'py-12 md:py-16' : 'py-16 md:py-24'}`}>
                <div className={cardClass}>
                    <aside
                        className={
                            isStacked
                                ? `border-b border-cream/15 bg-ink/50 p-6 md:p-8 ${isBold ? 'border-b-2 border-copper/40' : 'border-b border-cream/15'}`
                                : 'flex flex-col justify-between border-b border-cream/15 bg-ink/50 p-6 md:p-8 lg:border-r lg:border-b-0'
                        }
                    >
                        <div className={isStacked ? 'grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-end' : ''}>
                            <div className={`${isStacked ? '' : 'border-b border-cream/15 pb-6'}`}>
                                <span className="reveal-heading block font-sans text-[11px] font-medium tracking-[0.14em] text-copper uppercase">
                                    {copy.eyebrow}
                                </span>
                                <h2 className={`reveal-heading mt-3 font-display text-[clamp(38px,4vw,56px)] leading-[0.98] ${headingClass} ${isBold ? 'text-[clamp(46px,6vw,76px)]' : ''}`}>
                                    {copy.titleTop}{' '}
                                    {copy.titleMid}{' '}
                                    <em className="font-serif font-normal italic tracking-normal text-peach">{copy.titleAccent}</em>
                                </h2>
                                <p className={`mt-3 font-sans text-[14px] leading-[1.65] text-paper md:text-[15px] ${isBold ? 'max-w-[42ch] uppercase tracking-[0.02em]' : ''}`}>
                                    {copy.description}
                                </p>
                            </div>

                            <div className={isStacked ? 'lg:pl-8' : 'mt-6'}>
                                <span className="font-sans text-[11px] font-medium tracking-[0.14em] text-copper uppercase">
                                    {copy.summaryTitle}
                                </span>
                                <div className={isStacked ? 'mt-2 grid sm:grid-cols-2 sm:gap-x-6' : 'mt-2'}>
                                    <SummaryRow
                                        icon={Scissors}
                                        label="Servicio"
                                        value={selectedService ? selectedService.name : copy.placeholder}
                                        isPlaceholder={!selectedService}
                                    />
                                    <SummaryRow
                                        icon={CalendarDays}
                                        label="Fecha"
                                        value={dateSummary}
                                        isPlaceholder={!selectedDate}
                                    />
                                    <SummaryRow icon={Clock} label="Hora" value={timeSummary} isPlaceholder={!selectedTime} />
                                    <SummaryRow
                                        icon={Wallet}
                                        label="Total"
                                        value={totalSummary}
                                        isPlaceholder={!selectedService}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className={`mt-6 border-t border-cream/15 pt-5 ${isStacked ? 'lg:mt-8' : ''}`}>
                            <span className="block text-[12px] text-stone-muted">{copy.callPrompt}</span>
                            <a
                                href={phoneHref}
                                className="mt-2 inline-flex items-center gap-2 text-[13px] text-cream no-underline transition-colors duration-200 hover:text-copper"
                            >
                                <Phone className="size-4 text-copper" strokeWidth={1.6} aria-hidden="true" />
                                <span>{config.phone}</span>
                            </a>
                        </div>
                    </aside>

                    <div ref={stepsContainerRef} className="scroll-mt-20 p-6 md:p-10">
                        {step !== 'done' && <Stepper currentIndex={stepIndex} onGoTo={goToStep} />}

                        <div ref={panelRef} className={step === 'done' ? '' : 'mt-8 md:mt-10'}>
                            {errorMessage && step !== 'done' && (
                                <p role="alert" className="mb-5 border border-copper/40 bg-copper/10 px-4 py-3 text-[13px] text-peach-soft">
                                    {errorMessage}
                                </p>
                            )}

                            {step === 'service' && (
                                <>
                                    <h3 className={`mb-6 font-display text-[28px] md:text-[36px] ${headingClass}`}>
                                        {copy.serviceQuestion}
                                    </h3>
                                    {config.services.length === 0 ? (
                                        <div className={`border border-cream/20 bg-ink/30 p-6 text-center ${optionShape}`}>
                                            <p className="text-[14px] text-paper">
                                                Aún no hay servicios publicados para reserva online.
                                            </p>
                                            <a
                                                href={phoneHref}
                                                className="mt-4 inline-flex items-center gap-2 text-[13px] font-medium text-copper no-underline hover:underline"
                                            >
                                                <Phone className="size-4" strokeWidth={1.6} aria-hidden="true" />
                                                <span>Contáctanos al {config.phone}</span>
                                            </a>
                                        </div>
                                    ) : isStacked ? (
                                        <div className="border-t border-cream/15">
                                            {config.services.map((service, index) => {
                                                const isActive = service.id === selectedService?.id;

                                                return (
                                                    <button
                                                        key={service.id}
                                                        type="button"
                                                        onClick={() => onChooseService(service.id)}
                                                        aria-pressed={isActive}
                                                        className={`group grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-4 border-0 border-b border-cream/15 bg-transparent py-5 text-left transition-colors duration-200 ${
                                                            isActive ? 'text-copper' : 'text-cream hover:text-copper'
                                                        }`}
                                                    >
                                                        <span
                                                            className={`flex size-12 items-center justify-center transition-colors duration-200 ${isBold ? 'border-2' : 'border'} ${
                                                                isActive ? 'border-copper text-copper' : 'border-cream/20 text-copper'
                                                            }`}
                                                        >
                                                            {isBold ? (
                                                                <span className="font-display text-[15px] font-black tracking-[-0.02em]">
                                                                    {String(index + 1).padStart(2, '0')}
                                                                </span>
                                                            ) : (
                                                                <ServiceIcon name={service.icon} className="size-5" />
                                                            )}
                                                        </span>
                                                        <span className="grid gap-1">
                                                            <b className={`font-display text-[20px] ${isBold ? 'font-black uppercase tracking-[-0.01em]' : 'font-light tracking-[-0.02em]'}`}>
                                                                {service.name}
                                                            </b>
                                                            <span className="text-[13px] leading-[1.5] text-stone-muted">{service.detail}</span>
                                                            {service.featured && (
                                                                <span className="font-sans text-[10px] font-medium tracking-[0.14em] text-copper uppercase">
                                                                    {copy.favorite}
                                                                </span>
                                                            )}
                                                        </span>
                                                        <span className="flex items-center gap-4">
                                                            <span className="grid justify-items-end gap-0.5">
                                                                <strong className="font-display text-[22px] font-semibold tracking-[-0.02em]">
                                                                    {service.price}
                                                                </strong>
                                                                <span className="font-sans text-[11px] font-medium tracking-[0.05em] text-stone-muted uppercase">
                                                                    {service.duration}
                                                                </span>
                                                            </span>
                                                            <span
                                                                className={`flex size-5 items-center justify-center rounded-full border transition-colors duration-200 ${
                                                                    isActive ? 'border-copper bg-copper' : 'border-cream/25'
                                                                }`}
                                                            >
                                                                {isActive && (
                                                                    <Check className="size-3 text-on-accent" strokeWidth={3} aria-hidden="true" />
                                                                )}
                                                            </span>
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            {config.services.map((service) => {
                                                const isActive = service.id === selectedService?.id;

                                                return (
                                                    <button
                                                        key={service.id}
                                                        type="button"
                                                        onClick={() => onChooseService(service.id)}
                                                        aria-pressed={isActive}
                                                        className={`relative flex cursor-pointer flex-col gap-4 border p-5 text-left text-cream transition-all duration-300 ${optionShape} ${
                                                            isActive
                                                                ? 'border-copper bg-copper/10 shadow-[0_0_0_1px_var(--color-copper)]'
                                                                : 'border-cream/20 bg-transparent hover:-translate-y-0.5 hover:border-cream/40'
                                                        }`}
                                                    >
                                                        <div className="flex items-start justify-between">
                                                            <span className={`flex size-10 items-center justify-center border border-cream/20 text-copper ${isSalon ? 'rounded-full' : ''}`}>
                                                                <ServiceIcon name={service.icon} className="size-5" />
                                                            </span>
                                                            <span
                                                                className={`flex size-5 items-center justify-center rounded-full border transition-colors duration-200 ${
                                                                    isActive ? 'border-copper bg-copper' : 'border-cream/25'
                                                                }`}
                                                            >
                                                                {isActive && (
                                                                    <Check className="size-3 text-on-accent" strokeWidth={3} aria-hidden="true" />
                                                                )}
                                                            </span>
                                                        </div>
                                                        <div className="grid gap-1.5">
                                                            <b className="font-display text-[20px] font-semibold tracking-[-0.02em]">
                                                                {service.name}
                                                            </b>
                                                            <span className="text-[13px] leading-[1.5] text-stone-muted">{service.detail}</span>
                                                        </div>
                                                        <div className="flex items-baseline justify-between border-t border-cream/10 pt-3">
                                                            <span className="font-sans text-[12px] font-medium tracking-[0.05em] text-stone-muted">
                                                                {service.duration}
                                                            </span>
                                                            <strong className="font-display text-[24px] font-semibold tracking-[-0.02em]">
                                                                {service.price}
                                                            </strong>
                                                        </div>
                                                        {service.featured && (
                                                            <i className={`absolute top-0 right-0 translate-x-0 -translate-y-1/2 border border-copper bg-surface px-2 py-1 font-sans text-[11px] font-medium tracking-[0.05em] text-copper uppercase not-italic ${isSalon ? 'rounded-full' : ''}`}>
                                                                {copy.favorite}
                                                            </i>
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                    <div className="mt-8 flex justify-end">
                                        <button
                                            type="button"
                                            disabled={!selectedService}
                                            onClick={goToSchedule}
                                            className={`w-full sm:w-auto ${primaryButtonClass}`}
                                        >
                                            <span>{copy.chooseDay}</span>
                                            <ArrowRight className="size-4" strokeWidth={2} aria-hidden="true" />
                                        </button>
                                    </div>
                                </>
                            )}

                            {step === 'schedule' && (
                                <>
                                    <h3 className={`mb-6 font-display text-[28px] md:text-[36px] ${headingClass}`}>
                                        {copy.scheduleQuestion}
                                    </h3>

                                    <div className="flex items-center gap-1.5 sm:gap-2">
                                        <button
                                            type="button"
                                            aria-label="Semana anterior"
                                            disabled={weekStart === 0}
                                            onClick={() => setWeekStart((previous) => Math.max(0, previous - VISIBLE_DAYS))}
                                            className={`flex size-8 shrink-0 cursor-pointer items-center justify-center border border-cream/20 bg-transparent text-cream transition-colors duration-200 hover:border-copper disabled:cursor-not-allowed disabled:opacity-30 sm:size-9 ${isSalon ? 'rounded-full' : ''}`}
                                        >
                                            <ChevronLeft className="size-4" aria-hidden="true" />
                                        </button>
                                        <div className="grid flex-1 grid-cols-7 gap-1 sm:gap-2">
                                            {visibleDays.map((day) => {
                                                const isOpen = isOpenDay(day);
                                                const isSelected = selectedDate === day.key;

                                                return (
                                                    <button
                                                        key={day.key}
                                                        type="button"
                                                        disabled={!isOpen}
                                                        onClick={() => setSelectedDate(day.key)}
                                                        className={`flex cursor-pointer flex-col items-center gap-0.5 border px-0.5 py-2 transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-30 sm:px-1 sm:py-2.5 ${controlShape} ${
                                                            isSelected
                                                                ? 'border-copper bg-copper text-on-accent'
                                                                : 'border-cream/20 bg-transparent text-cream hover:border-cream/50'
                                                        }`}
                                                    >
                                                        <span
                                                            className={`font-sans text-[10px] font-medium tracking-[0.02em] sm:text-[11px] ${
                                                                isSelected ? 'text-on-accent' : 'text-stone-muted'
                                                            }`}
                                                        >
                                                            {day.weekday}
                                                        </span>
                                                        <b className="font-display text-[17px] leading-none sm:text-[20px]">{day.dayNumber}</b>
                                                        <span
                                                            className={`font-sans text-[10px] font-medium tracking-[0.02em] sm:text-[11px] ${
                                                                isSelected ? 'text-on-accent' : 'text-stone-muted'
                                                            }`}
                                                        >
                                                            {day.isToday ? 'HOY' : day.month}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        <button
                                            type="button"
                                            aria-label="Semana siguiente"
                                            disabled={weekStart + VISIBLE_DAYS >= days.length}
                                            onClick={() =>
                                                setWeekStart((previous) => Math.min(days.length - VISIBLE_DAYS, previous + VISIBLE_DAYS))
                                            }
                                            className={`flex size-8 shrink-0 cursor-pointer items-center justify-center border border-cream/20 bg-transparent text-cream transition-colors duration-200 hover:border-copper disabled:cursor-not-allowed disabled:opacity-30 sm:size-9 ${isSalon ? 'rounded-full' : ''}`}
                                        >
                                            <ChevronRight className="size-4" aria-hidden="true" />
                                        </button>
                                    </div>

                                    <div className="mt-8 min-h-[140px]">
                                        {!selectedDate ? (
                                            <p className="text-[13px] text-stone-muted">{copy.noDays}</p>
                                        ) : isLoadingSlots ? (
                                            <div className="flex items-center gap-2 text-[13px] text-stone-muted">
                                                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                                                <span>{copy.searching}</span>
                                            </div>
                                        ) : groupedSlots.length === 0 ? (
                                            <p className="text-[13px] text-stone-muted">
                                                {copy.noSlots}
                                            </p>
                                        ) : (
                                            <div className="grid gap-6">
                                                {groupedSlots.map((group) => (
                                                    <div key={group.label}>
                                                        <span className="mb-3 block font-sans text-[12px] font-medium tracking-[0.06em] text-stone-muted uppercase">
                                                            {group.label}
                                                        </span>
                                                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                                                            {group.items.map((slot) => (
                                                                <button
                                                                    key={slot}
                                                                    type="button"
                                                                    onClick={() => setSelectedTime(slot)}
                                                                    className={`cursor-pointer border py-3 font-sans text-[14px] font-medium transition-colors duration-200 ${controlShape} ${
                                                                        selectedTime === slot
                                                                            ? 'border-copper bg-copper text-on-accent'
                                                                            : 'border-cream/20 bg-transparent text-cream hover:border-cream/50'
                                                                    }`}
                                                                >
                                                                    {slot}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-8 flex items-center justify-between gap-4">
                                        <button type="button" onClick={() => goToStep('service')} className={ghostButtonClass}>
                                            <ArrowLeft className="size-3.5" aria-hidden="true" />
                                            <span>{copy.backLabel}</span>
                                        </button>
                                        <button
                                            type="button"
                                            disabled={!selectedTime}
                                            onClick={() => goToStep('details')}
                                            className={primaryButtonClass}
                                        >
                                            <span>{copy.continueLabel}</span>
                                            <ArrowRight className="size-4" strokeWidth={2} aria-hidden="true" />
                                        </button>
                                    </div>
                                </>
                            )}

                            {step === 'details' && (
                                <form onSubmit={submitBooking}>
                                    <h3 className={`mb-2 font-display text-[28px] md:text-[36px] ${headingClass}`}>
                                        {copy.detailsTitle}
                                    </h3>
                                    <p className="mb-6 text-[13px] text-stone-muted">
                                        {copy.detailsDescription}
                                    </p>
                                    <div className="grid gap-4">
                                        <label className="grid gap-2">
                                            <span className="font-sans text-[12px] font-medium tracking-[0.05em] text-stone-muted uppercase">{copy.nameLabel}</span>
                                            <input
                                                required
                                                type="text"
                                                autoComplete="name"
                                                placeholder={copy.namePlaceholder}
                                                value={customer.customer_name}
                                                onChange={updateCustomerField('customer_name')}
                                                className={inputClass}
                                            />
                                        </label>
                                        <label className="grid gap-2">
                                            <span className="font-sans text-[12px] font-medium tracking-[0.05em] text-stone-muted uppercase">{copy.phoneLabel}</span>
                                            <input
                                                required
                                                type="tel"
                                                autoComplete="tel"
                                                placeholder={copy.phonePlaceholder}
                                                value={customer.customer_phone}
                                                onChange={updateCustomerField('customer_phone')}
                                                className={inputClass}
                                            />
                                        </label>
                                        {loyaltyInfo?.qualifies_for_discount && (
                                            <div className={`flex items-start gap-3 border border-copper/40 bg-copper/10 px-4 py-3 text-[13px] text-cream ${controlShape}`}>
                                                <Sparkles className="mt-0.5 size-4 shrink-0 text-copper" aria-hidden="true" />
                                                <div className="grid gap-0.5">
                                                    <span className="font-medium">
                                                        {loyaltyInfo.reason} · {loyaltyInfo.discount_percent}% de descuento aplicado
                                                    </span>
                                                    <span className="text-[12px] text-stone-muted">
                                                        {loyaltyInfo.completed_visits > 0
                                                            ? `Gracias por tus ${loyaltyInfo.completed_visits} visitas completadas.`
                                                            : 'Beneficio exclusivo activo en tu perfil.'}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                        <label className="grid gap-2">
                                            <span className="font-sans text-[12px] font-medium tracking-[0.05em] text-stone-muted uppercase">
                                                {copy.emailLabel}
                                            </span>
                                            <input
                                                type="email"
                                                autoComplete="email"
                                                placeholder={copy.emailPlaceholder}
                                                value={customer.customer_email}
                                                onChange={updateCustomerField('customer_email')}
                                                className={inputClass}
                                            />
                                        </label>
                                        <label className="grid gap-2">
                                            <span className="font-sans text-[12px] font-medium tracking-[0.05em] text-stone-muted uppercase">
                                                {copy.notesLabel}
                                            </span>
                                            <textarea
                                                rows={2}
                                                placeholder={copy.notesPlaceholder}
                                                value={customer.notes}
                                                onChange={updateCustomerField('notes')}
                                                className={inputClass}
                                            />
                                        </label>
                                    </div>
                                    <div className="mt-8 flex items-center justify-between gap-4">
                                        <button type="button" onClick={() => goToStep('schedule')} className={ghostButtonClass}>
                                            <ArrowLeft className="size-3.5" aria-hidden="true" />
                                            <span>{copy.backLabel}</span>
                                        </button>
                                        <button type="submit" disabled={isSubmitting} className={primaryButtonClass}>
                                            <span>{isSubmitting ? copy.submittingLabel : copy.confirmLabel}</span>
                                            {isSubmitting ? (
                                                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                                            ) : (
                                                <Check className="size-4" strokeWidth={2.5} aria-hidden="true" />
                                            )}
                                        </button>
                                    </div>
                                </form>
                            )}

                            {step === 'done' && confirmedBooking && (
                                <div className="flex min-h-[380px] flex-col items-center justify-center text-center">
                                    <span className={`flex size-16 items-center justify-center bg-copper text-on-accent ${isSalon ? 'rounded-full' : ''}`}>
                                        <Check className="size-8" strokeWidth={2.5} aria-hidden="true" />
                                    </span>
                                    <h3 className={`mt-6 font-display text-[32px] md:text-[40px] ${headingClass}`}>
                                        {copy.doneTitle}
                                    </h3>
                                    <p className="mt-3 max-w-[360px] text-[13px] leading-[1.6] text-stone-muted">
                                        {selectedService.name} el {formatLongDate(selectedDate)} a las {selectedTime}. Te contactaremos al{' '}
                                        {customer.customer_phone} si hay algún cambio.
                                    </p>
                                    <span className={`mt-5 border border-cream/20 px-3 py-1.5 font-sans text-[12px] font-medium tracking-[0.05em] text-copper ${isSalon ? 'rounded-full' : ''}`}>
                                        {copy.numberPrefix}{' '}
                                        {confirmedBooking.reference_code ?? String(confirmedBooking.id).slice(-6).toUpperCase()}
                                    </span>
                                    {confirmedBooking.discount_percent > 0 && (
                                        <span className="mt-3 text-[12px] text-copper">
                                            {confirmedBooking.discount_reason} (-{confirmedBooking.discount_percent}%):{' '}
                                            {currencyPrefix} {Number(confirmedBooking.final_price).toFixed(2)}
                                        </span>
                                    )}
                                    <button type="button" onClick={restartBooking} className={`mt-8 ${ghostButtonClass}`}>
                                        {copy.restartLabel}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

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
    Wallet,
} from 'lucide-react';
import { ServiceIcon } from './ServiceIcon';
import { apiGet, apiPost } from '../lib/api';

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

const primaryButtonClass =
    'inline-flex cursor-pointer items-center justify-center gap-3 border-0 bg-copper px-6 py-4 text-[13px] font-bold text-[#241512] transition-all duration-300 hover:-translate-y-0.5 hover:bg-copper-hover disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-cream/10 disabled:text-stone-muted';

const ghostButtonClass =
    'inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent px-1 py-2 font-sans text-[12px] font-medium tracking-[0.06em] text-stone-muted uppercase transition-colors duration-200 hover:text-cream';

const inputClass =
    'w-full border border-cream/20 bg-ink/40 px-4 py-3.5 text-[13px] text-cream outline-none transition-colors duration-200 placeholder:text-stone-muted focus:border-copper';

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
                                        ? 'border-copper bg-copper text-[#241512]'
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

export function BookingSection({ config, selectedServiceId, onChooseService }) {
    const [step, setStep] = useState('service');
    const [weekStart, setWeekStart] = useState(0);
    const [selectedDate, setSelectedDate] = useState(null);
    const [selectedTime, setSelectedTime] = useState(null);
    const [slots, setSlots] = useState([]);
    const [isLoadingSlots, setIsLoadingSlots] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [customer, setCustomer] = useState({ customer_name: '', customer_phone: '', customer_email: '', notes: '' });
    const [confirmedBooking, setConfirmedBooking] = useState(null);
    const panelRef = useRef(null);

    const days = useMemo(buildDays, []);
    const visibleDays = days.slice(weekStart, weekStart + VISIBLE_DAYS);
    const phoneHref = `tel:${config.phone.replace(/[^+0-9]/g, '')}`;
    const selectedService = config.services.find((service) => service.id === selectedServiceId) ?? config.services[0];
    const stepIndex = Math.max(0, steps.findIndex((item) => item.id === step));
    const isOpenDay = (day) =>
        config.openDays.includes(day.dayOfWeek) && !(config.blockedDates ?? []).includes(day.key);

    const groupedSlots = useMemo(
        () => [
            { label: 'Mañana', items: slots.filter((slot) => Number(slot.split(':')[0]) < 14) },
            { label: 'Tarde', items: slots.filter((slot) => Number(slot.split(':')[0]) >= 14) },
        ].filter((group) => group.items.length > 0),
        [slots]
    );

    useEffect(() => {
        if (panelRef.current) {
            gsap.fromTo(panelRef.current, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' });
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
        setErrorMessage('');
        setCustomer({ customer_name: '', customer_phone: '', customer_email: '', notes: '' });
    };

    const dateSummary = selectedDate ? formatLongDate(selectedDate) : 'Por elegir';
    const timeSummary = selectedTime ?? 'Por elegir';

    return (
        <section
            id="reservar"
            className="relative border-t border-cream/20 bg-gradient-to-b from-ink via-[#2e2019] to-ink"
        >
            <div className="mx-auto max-w-[1480px] px-4 py-[90px] md:px-6 lg:px-8 md:py-[130px]">
                <div className="mb-[45px] max-w-[560px] md:mb-[65px]">
                    <span className="reveal-heading block font-sans text-[12px] font-medium tracking-[0.06em] text-copper uppercase">
                        RESERVA ONLINE · EN 3 PASOS
                    </span>
                    <h2 className="reveal-heading mt-[23px] font-display text-[clamp(51px,6vw,88px)] leading-[0.98] font-semibold tracking-[-0.02em]">
                        Reserva
                        <br />
                        tu{' '}
                        <em className="font-serif font-normal italic tracking-normal text-peach">silla.</em>
                    </h2>
                    <p className="mt-[26px] font-sans text-[18px] leading-[1.65] text-paper">
                        Elige servicio, día y hora. Sin llamadas ni esperas: te guardamos el momento y te esperamos con el café puesto.
                    </p>
                </div>

                <div className="booking-card grid border border-cream/20 bg-surface shadow-[0_30px_80px_rgba(0,0,0,0.35)] lg:grid-cols-[0.8fr_1.5fr]">
                    <aside className="border-b border-cream/15 bg-ink/50 p-6 md:p-8 lg:border-r lg:border-b-0">
                        <span className="font-sans text-[12px] font-medium tracking-[0.06em] text-copper uppercase">Tu reserva</span>
                        <div className="mt-4">
                            <SummaryRow
                                icon={Scissors}
                                label="Servicio"
                                value={selectedService ? selectedService.name : 'Por elegir'}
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
                                value={
                                    selectedService
                                        ? `${selectedService.price} · ${selectedService.duration.toLowerCase()}`
                                        : 'Por elegir'
                                }
                                isPlaceholder={!selectedService}
                            />
                        </div>
                        <div className="mt-6 border-t border-cream/15 pt-5">
                            <span className="block text-[12px] text-stone-muted">¿Prefieres llamar?</span>
                            <a
                                href={phoneHref}
                                className="mt-2 inline-flex items-center gap-2 text-[13px] text-cream no-underline transition-colors duration-200 hover:text-copper"
                            >
                                <Phone className="size-4 text-copper" strokeWidth={1.6} aria-hidden="true" />
                                <span>{config.phone}</span>
                            </a>
                        </div>
                    </aside>

                    <div className="p-6 md:p-10">
                        {step !== 'done' && <Stepper currentIndex={stepIndex} onGoTo={goToStep} />}

                        <div ref={panelRef} className={step === 'done' ? '' : 'mt-8 md:mt-10'}>
                            {errorMessage && step !== 'done' && (
                                <p role="alert" className="mb-5 border border-copper/40 bg-copper/10 px-4 py-3 text-[13px] text-peach-soft">
                                    {errorMessage}
                                </p>
                            )}

                            {step === 'service' && (
                                <>
                                    <h3 className="mb-6 font-display text-[28px] font-semibold tracking-[-0.02em] md:text-[36px]">
                                        ¿Qué hacemos hoy?
                                    </h3>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {config.services.map((service) => {
                                            const isActive = service.id === selectedService?.id;

                                            return (
                                                <button
                                                    key={service.id}
                                                    type="button"
                                                    onClick={() => onChooseService(service.id)}
                                                    aria-pressed={isActive}
                                                    className={`relative flex cursor-pointer flex-col gap-4 border p-5 text-left text-cream transition-all duration-300 ${
                                                        isActive
                                                            ? 'border-copper bg-copper/10 shadow-[0_0_0_1px_var(--color-copper)]'
                                                            : 'border-cream/20 bg-transparent hover:-translate-y-0.5 hover:border-cream/40'
                                                    }`}
                                                >
                                                    <div className="flex items-start justify-between">
                                                        <span className="flex size-10 items-center justify-center border border-cream/20 text-copper">
                                                            <ServiceIcon name={service.icon} className="size-5" />
                                                        </span>
                                                        <span
                                                            className={`flex size-5 items-center justify-center rounded-full border transition-colors duration-200 ${
                                                                isActive ? 'border-copper bg-copper' : 'border-cream/25'
                                                            }`}
                                                        >
                                                            {isActive && (
                                                                <Check className="size-3 text-[#241512]" strokeWidth={3} aria-hidden="true" />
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
                                                        <i className="absolute top-0 right-0 translate-x-0 -translate-y-1/2 border border-copper bg-surface px-2 py-1 font-sans text-[11px] font-medium tracking-[0.05em] text-copper uppercase not-italic">
                                                            Favorito
                                                        </i>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <div className="mt-8 flex justify-end">
                                        <button
                                            type="button"
                                            disabled={!selectedService}
                                            onClick={goToSchedule}
                                            className={`w-full sm:w-auto ${primaryButtonClass}`}
                                        >
                                            <span>Elegir día y hora</span>
                                            <ArrowRight className="size-4" strokeWidth={2} aria-hidden="true" />
                                        </button>
                                    </div>
                                </>
                            )}

                            {step === 'schedule' && (
                                <>
                                    <h3 className="mb-6 font-display text-[28px] font-semibold tracking-[-0.02em] md:text-[36px]">
                                        ¿Cuándo te viene bien?
                                    </h3>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            aria-label="Semana anterior"
                                            disabled={weekStart === 0}
                                            onClick={() => setWeekStart((previous) => Math.max(0, previous - VISIBLE_DAYS))}
                                            className="flex size-9 shrink-0 cursor-pointer items-center justify-center border border-cream/20 bg-transparent text-cream transition-colors duration-200 hover:border-copper disabled:cursor-not-allowed disabled:opacity-30"
                                        >
                                            <ChevronLeft className="size-4" aria-hidden="true" />
                                        </button>
                                        <div className="grid flex-1 grid-cols-7 gap-1.5 md:gap-2">
                                            {visibleDays.map((day) => {
                                                const isOpen = isOpenDay(day);
                                                const isSelected = selectedDate === day.key;

                                                return (
                                                    <button
                                                        key={day.key}
                                                        type="button"
                                                        disabled={!isOpen}
                                                        onClick={() => setSelectedDate(day.key)}
                                                        className={`flex cursor-pointer flex-col items-center gap-0.5 border px-1 py-2.5 transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-30 ${
                                                            isSelected
                                                                ? 'border-copper bg-copper text-[#241512]'
                                                                : 'border-cream/20 bg-transparent text-cream hover:border-cream/50'
                                                        }`}
                                                    >
                                                        <span
                                                            className={`font-sans text-[11px] font-medium tracking-[0.03em] ${
                                                                isSelected ? 'text-[#241512]' : 'text-stone-muted'
                                                            }`}
                                                        >
                                                            {day.weekday}
                                                        </span>
                                                        <b className="font-display text-[20px] leading-none">{day.dayNumber}</b>
                                                        <span
                                                            className={`font-sans text-[11px] font-medium tracking-[0.03em] ${
                                                                isSelected ? 'text-[#241512]' : 'text-stone-muted'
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
                                            className="flex size-9 shrink-0 cursor-pointer items-center justify-center border border-cream/20 bg-transparent text-cream transition-colors duration-200 hover:border-copper disabled:cursor-not-allowed disabled:opacity-30"
                                        >
                                            <ChevronRight className="size-4" aria-hidden="true" />
                                        </button>
                                    </div>

                                    <div className="mt-8 min-h-[140px]">
                                        {!selectedDate ? (
                                            <p className="text-[13px] text-stone-muted">No hay días disponibles por ahora.</p>
                                        ) : isLoadingSlots ? (
                                            <div className="flex items-center gap-2 text-[13px] text-stone-muted">
                                                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                                                <span>Buscando horarios</span>
                                            </div>
                                        ) : groupedSlots.length === 0 ? (
                                            <p className="text-[13px] text-stone-muted">
                                                No quedan horarios ese día. Prueba con otra fecha.
                                            </p>
                                        ) : (
                                            <div className="grid gap-6">
                                                {groupedSlots.map((group) => (
                                                    <div key={group.label}>
                                                        <span className="mb-3 block font-sans text-[12px] font-medium tracking-[0.06em] text-stone-muted uppercase">
                                                            {group.label}
                                                        </span>
                                                        <div className="grid grid-cols-4 gap-2 md:grid-cols-5">
                                                            {group.items.map((slot) => (
                                                                <button
                                                                    key={slot}
                                                                    type="button"
                                                                    onClick={() => setSelectedTime(slot)}
                                                                    className={`cursor-pointer border py-3 font-sans text-[14px] font-medium transition-colors duration-200 ${
                                                                        selectedTime === slot
                                                                            ? 'border-copper bg-copper text-[#241512]'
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
                                            <span>Atrás</span>
                                        </button>
                                        <button
                                            type="button"
                                            disabled={!selectedTime}
                                            onClick={() => goToStep('details')}
                                            className={primaryButtonClass}
                                        >
                                            <span>Continuar</span>
                                            <ArrowRight className="size-4" strokeWidth={2} aria-hidden="true" />
                                        </button>
                                    </div>
                                </>
                            )}

                            {step === 'details' && (
                                <form onSubmit={submitBooking}>
                                    <h3 className="mb-2 font-display text-[28px] font-semibold tracking-[-0.02em] md:text-[36px]">
                                        Casi listo
                                    </h3>
                                    <p className="mb-6 text-[13px] text-stone-muted">
                                        Solo necesitamos saber cómo contactarte si hay algún cambio.
                                    </p>
                                    <div className="grid gap-4">
                                        <label className="grid gap-2">
                                            <span className="font-sans text-[12px] font-medium tracking-[0.05em] text-stone-muted uppercase">Nombre</span>
                                            <input
                                                required
                                                type="text"
                                                autoComplete="name"
                                                placeholder="Tu nombre"
                                                value={customer.customer_name}
                                                onChange={updateCustomerField('customer_name')}
                                                className={inputClass}
                                            />
                                        </label>
                                        <label className="grid gap-2">
                                            <span className="font-sans text-[12px] font-medium tracking-[0.05em] text-stone-muted uppercase">Teléfono</span>
                                            <input
                                                required
                                                type="tel"
                                                autoComplete="tel"
                                                placeholder="+34 600 00 00 00"
                                                value={customer.customer_phone}
                                                onChange={updateCustomerField('customer_phone')}
                                                className={inputClass}
                                            />
                                        </label>
                                        <label className="grid gap-2">
                                            <span className="font-sans text-[12px] font-medium tracking-[0.05em] text-stone-muted uppercase">
                                                Correo (opcional)
                                            </span>
                                            <input
                                                type="email"
                                                autoComplete="email"
                                                placeholder="tu@correo.com"
                                                value={customer.customer_email}
                                                onChange={updateCustomerField('customer_email')}
                                                className={inputClass}
                                            />
                                        </label>
                                        <label className="grid gap-2">
                                            <span className="font-sans text-[12px] font-medium tracking-[0.05em] text-stone-muted uppercase">
                                                Observaciones (opcional)
                                            </span>
                                            <textarea
                                                rows={2}
                                                placeholder="Ej. degradado bajo, perfilado a navaja..."
                                                value={customer.notes}
                                                onChange={updateCustomerField('notes')}
                                                className={inputClass}
                                            />
                                        </label>
                                    </div>
                                    <div className="mt-8 flex items-center justify-between gap-4">
                                        <button type="button" onClick={() => goToStep('schedule')} className={ghostButtonClass}>
                                            <ArrowLeft className="size-3.5" aria-hidden="true" />
                                            <span>Atrás</span>
                                        </button>
                                        <button type="submit" disabled={isSubmitting} className={primaryButtonClass}>
                                            <span>{isSubmitting ? 'Reservando' : 'Confirmar reserva'}</span>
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
                                    <span className="flex size-16 items-center justify-center rounded-full bg-copper text-[#241512]">
                                        <Check className="size-8" strokeWidth={2.5} aria-hidden="true" />
                                    </span>
                                    <h3 className="mt-6 font-display text-[32px] font-semibold tracking-[-0.02em] md:text-[40px]">
                                        Tu silla está guardada
                                    </h3>
                                    <p className="mt-3 max-w-[360px] text-[13px] leading-[1.6] text-stone-muted">
                                        {selectedService.name} el {formatLongDate(selectedDate)} a las {selectedTime}. Te contactaremos al{' '}
                                        {customer.customer_phone} si hay algún cambio.
                                    </p>
                                    <span className="mt-5 border border-cream/20 px-3 py-1.5 font-sans text-[12px] font-medium tracking-[0.05em] text-copper">
                                        RESERVA N.º {confirmedBooking.id}
                                    </span>
                                    <button type="button" onClick={restartBooking} className={`mt-8 ${ghostButtonClass}`}>
                                        Hacer otra reserva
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

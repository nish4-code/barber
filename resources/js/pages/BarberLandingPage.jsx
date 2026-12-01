import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { barberConfig } from '../data/barberConfig';
import { ShopNavbar } from '../components/ShopNavbar';
import { HeroSection } from '../components/HeroSection';
import { IntroSection } from '../components/IntroSection';
import { ServicesSection } from '../components/ServicesSection';
import { AmbienceSection } from '../components/AmbienceSection';
import { SpaceSection } from '../components/SpaceSection';
import { BookingSection } from '../components/BookingSection';
import { QuoteSection } from '../components/QuoteSection';
import { ShopFooter } from '../components/ShopFooter';

gsap.registerPlugin(ScrollTrigger);

export function BarberLandingPage() {
    const pageRef = useRef(null);
    const cursorRef = useRef(null);
    const lenisRef = useRef(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [selectedServiceId, setSelectedServiceId] = useState(barberConfig.services[0].id);
    const [isBookingConfirmed, setIsBookingConfirmed] = useState(false);

    useEffect(() => {
        const lenis = new Lenis({
            duration: 1.15,
            smoothWheel: true,
            touchMultiplier: 1.2,
        });
        lenisRef.current = lenis;

        lenis.on('scroll', ScrollTrigger.update);

        const updateLenis = (time) => {
            lenis.raf(time * 1000);
        };

        gsap.ticker.add(updateLenis);
        gsap.ticker.lagSmoothing(0);

        const ctx = gsap.context(() => {
            const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });

            intro
                .from('.shop-nav', { y: -25, opacity: 0, duration: 0.7 })
                .from('.shop-hero-image', { clipPath: 'inset(0 100% 0 0)', duration: 1.4 }, '-=0.35')
                .from('.shop-hero-copy .shop-kicker', { y: 30, opacity: 0, duration: 0.5 }, '-=0.65')
                .from('.shop-hero h1', { y: 55, opacity: 0, duration: 1 }, '-=0.35')
                .from(
                    '.shop-hero-copy p, .shop-hero-copy .shop-button',
                    { y: 22, opacity: 0, stagger: 0.1, duration: 0.55 },
                    '-=0.55'
                );

            gsap.to('.shop-hero-image img', {
                scale: 1.12,
                yPercent: 8,
                ease: 'none',
                scrollTrigger: {
                    trigger: '.shop-hero',
                    start: 'top top',
                    end: 'bottom top',
                    scrub: true,
                },
            });

            gsap.utils.toArray('.reveal-heading').forEach((element) => {
                gsap.from(element, {
                    y: 38,
                    opacity: 0,
                    duration: 0.8,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: element,
                        start: 'top 84%',
                        once: true,
                    },
                });
            });

            gsap.utils.toArray('.service-line').forEach((element, index) => {
                gsap.from(element, {
                    x: -70,
                    opacity: 0,
                    duration: 0.65,
                    delay: index * 0.09,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: '.service-list',
                        start: 'top 80%',
                        once: true,
                    },
                });
            });

            gsap.from('.team-photo', {
                clipPath: 'inset(0 0 100% 0)',
                scale: 1.08,
                duration: 1.1,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '.team-photo',
                    start: 'top 78%',
                    once: true,
                },
            });

            gsap.from('.space-image', {
                clipPath: 'inset(0 100% 0 0)',
                duration: 1.2,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '.space-image',
                    start: 'top 80%',
                    once: true,
                },
            });

            gsap.from('.booking-card', {
                y: 50,
                opacity: 0,
                rotate: 2,
                duration: 0.9,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '.booking-card',
                    start: 'top 82%',
                    once: true,
                },
            });
        }, pageRef);

        const handlePointerMove = (event) => {
            if (cursorRef.current) {
                cursorRef.current.style.left = `${event.clientX}px`;
                cursorRef.current.style.top = `${event.clientY}px`;
            }
        };

        window.addEventListener('pointermove', handlePointerMove, { passive: true });

        return () => {
            window.removeEventListener('pointermove', handlePointerMove);
            ctx.revert();
            gsap.ticker.remove(updateLenis);
            lenis.destroy();
            lenisRef.current = null;
        };
    }, []);

    const scrollToAnchor = useCallback((event, href) => {
        const target = document.querySelector(href);

        if (target) {
            event.preventDefault();
            setIsMenuOpen(false);

            if (lenisRef.current) {
                lenisRef.current.scrollTo(target);
            } else {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        }
    }, []);

    const handleSelectServiceFromList = useCallback((serviceId) => {
        setSelectedServiceId(serviceId);
        setIsBookingConfirmed(false);

        const bookingSection = document.querySelector('#reservar');

        if (bookingSection) {
            if (lenisRef.current) {
                lenisRef.current.scrollTo(bookingSection, { offset: -40 });
            } else {
                bookingSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    }, []);

    return (
        <div ref={pageRef} className="relative min-h-screen bg-ink text-cream">
            <div className="barber-grain pointer-events-none fixed inset-0 z-30 opacity-5" />
            <div
                ref={cursorRef}
                className="pointer-events-none fixed -top-48 -left-48 z-40 hidden size-[180px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-copper/40 opacity-40 md:block"
            />

            <ShopNavbar
                config={barberConfig}
                isMenuOpen={isMenuOpen}
                onToggleMenu={() => setIsMenuOpen((previous) => !previous)}
                onNavigate={scrollToAnchor}
            />

            <main id="inicio">
                <HeroSection config={barberConfig} onNavigate={scrollToAnchor} />
                <IntroSection config={barberConfig} />
                <ServicesSection
                    services={barberConfig.services}
                    onSelectService={handleSelectServiceFromList}
                />
                <AmbienceSection config={barberConfig} onNavigate={scrollToAnchor} />
                <SpaceSection config={barberConfig} />
                <BookingSection
                    config={barberConfig}
                    selectedServiceId={selectedServiceId}
                    isConfirmed={isBookingConfirmed}
                    onChooseService={setSelectedServiceId}
                    onConfirmBooking={() => setIsBookingConfirmed(true)}
                    onResetBooking={() => setIsBookingConfirmed(false)}
                />
                <QuoteSection config={barberConfig} />
            </main>

            <ShopFooter config={barberConfig} />
        </div>
    );
}

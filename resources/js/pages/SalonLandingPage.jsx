import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { BookingSection } from '../components/BookingSection';
import { SalonNavbar } from '../components/salon/SalonNavbar';
import { SalonHero } from '../components/salon/SalonHero';
import { SalonIntro } from '../components/salon/SalonIntro';
import { SalonServices } from '../components/salon/SalonServices';
import { SalonAmbience } from '../components/salon/SalonAmbience';
import { SalonSpace } from '../components/salon/SalonSpace';
import { SalonQuoteSection } from '../components/salon/SalonQuoteSection';
import { SalonFooter } from '../components/salon/SalonFooter';
import { SalonMobileBookingBar } from '../components/salon/SalonMobileBookingBar';

gsap.registerPlugin(ScrollTrigger);

export function SalonLandingPage({ config }) {
    const pageRef = useRef(null);
    const lenisRef = useRef(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [selectedServiceId, setSelectedServiceId] = useState(config.services[0]?.id ?? null);
    const [bookingResetKey, setBookingResetKey] = useState(0);

    useEffect(() => {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const lenis = reduceMotion
            ? null
            : new Lenis({
                  duration: 1.1,
                  smoothWheel: true,
                  touchMultiplier: 1.15,
              });

        let updateLenis = null;

        if (lenis) {
            lenisRef.current = lenis;
            lenis.on('scroll', ScrollTrigger.update);

            updateLenis = (time) => {
                lenis.raf(time * 1000);
            };

            gsap.ticker.add(updateLenis);
            gsap.ticker.lagSmoothing(0);
        }

        const ctx = gsap.context(() => {
            if (reduceMotion) {
                return;
            }

            const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });

            intro
                .from('.salon-nav', { y: -20, opacity: 0, duration: 0.6 })
                .from('.salon-hero-kicker', { y: 18, opacity: 0, duration: 0.5 }, '-=0.3')
                .from('.salon-hero-title', { y: 45, opacity: 0, duration: 0.9 }, '-=0.25')
                .from('.salon-hero-copy p', { y: 20, opacity: 0, duration: 0.5 }, '-=0.5')
                .from('.salon-hero-actions', { y: 18, opacity: 0, duration: 0.5 }, '-=0.35')
                .from('.salon-hero-frame', { y: 40, opacity: 0, duration: 1.1 }, '-=0.9');

            gsap.to('.salon-hero-frame img', {
                scale: 1.08,
                ease: 'none',
                scrollTrigger: {
                    trigger: '.salon-hero',
                    start: 'top top',
                    end: 'bottom top',
                    scrub: true,
                },
            });

            gsap.utils.toArray('.salon-reveal').forEach((element) => {
                gsap.from(element, {
                    y: 34,
                    opacity: 0,
                    duration: 0.8,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: element,
                        start: 'top 85%',
                        once: true,
                    },
                });
            });

            gsap.utils.toArray('.salon-card').forEach((element, index) => {
                gsap.from(element, {
                    y: 30,
                    opacity: 0,
                    duration: 0.7,
                    delay: index * 0.06,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: element,
                        start: 'top 88%',
                        once: true,
                    },
                });
            });

            gsap.from('.salon-image', {
                y: 40,
                opacity: 0,
                duration: 0.9,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '.salon-image',
                    start: 'top 82%',
                    once: true,
                },
            });
        }, pageRef);

        return () => {
            ctx.revert();

            if (lenis) {
                gsap.ticker.remove(updateLenis);
                lenis.destroy();
                lenisRef.current = null;
            }
        };
    }, []);

    const scrollToAnchor = useCallback((event, href) => {
        const target = document.querySelector(href);

        if (target) {
            event.preventDefault();
            setIsMenuOpen(false);

            if (lenisRef.current) {
                lenisRef.current.scrollTo(target, { offset: href === '#inicio' ? 0 : -78 });
            } else {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        }
    }, []);

    const handleSelectServiceFromList = useCallback((serviceId) => {
        setSelectedServiceId(serviceId);
        setBookingResetKey((previous) => previous + 1);

        const bookingSection = document.querySelector('.booking-card');

        if (bookingSection) {
            if (lenisRef.current) {
                lenisRef.current.scrollTo(bookingSection, { offset: -90 });
            } else {
                bookingSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    }, []);

    return (
        <div ref={pageRef} className="relative min-h-screen text-cream">
            <SalonNavbar
                config={config}
                isMenuOpen={isMenuOpen}
                onToggleMenu={() => setIsMenuOpen((previous) => !previous)}
                onNavigate={scrollToAnchor}
            />

            <main id="inicio">
                <SalonHero config={config} onNavigate={scrollToAnchor} />
                <SalonIntro config={config} />
                <SalonServices services={config.services} onSelectService={handleSelectServiceFromList} />
                <SalonAmbience config={config} onNavigate={scrollToAnchor} />
                <SalonSpace config={config} onNavigate={scrollToAnchor} />
                <BookingSection
                    key={bookingResetKey}
                    config={config}
                    design="salon"
                    selectedServiceId={selectedServiceId}
                    onChooseService={setSelectedServiceId}
                />
                <SalonQuoteSection config={config} />
            </main>

            <SalonFooter config={config} />
            <SalonMobileBookingBar onNavigate={scrollToAnchor} />
        </div>
    );
}

import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Shield, Cpu, Search, ChevronDown } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-fade';

import Supertitle from '../components/Supertitle';
import ParallelogramButton from '../components/ParallelogramButton';
import BackgroundNarrative from '../components/BackgroundNarrative';

gsap.registerPlugin(ScrollTrigger);

const industries = [
  {
    title: 'Technical Challenges',
    description: 'From cybersecurity to AI development, compete in high-stakes technical arenas designed for the elite.',
    icon: Shield,
    image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=1200'
  },
  {
    title: 'Creative Innovation',
    description: 'Showcase your design thinking and product strategy in our non-technical innovation tracks.',
    icon: Cpu,
    image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=1200'
  },
  {
    title: 'Future Leadership',
    description: 'Engage in debates and pitches that shape the ethical and business landscape of tomorrow.',
    icon: Search,
    image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=1200'
  }
];

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const statesRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    // Handle hash scroll on mount
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }
  }, [location]);

  useEffect(() => {
    if (!containerRef.current || !heroRef.current || !statesRef.current) return;

    const states = statesRef.current.children;
    const totalStates = states.length;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "bottom bottom",
        pin: heroRef.current,
        scrub: 1,
      }
    });

    // Background Grid Animation
    // (Now handled by BackgroundNarrative component)

    // Animate through states based on scroll progress
    Array.from(states).forEach((state, i) => {
      tl.to(state as HTMLElement, {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: "power2.inOut",
      }, i > 0 ? ">-0.5" : 0);

      if (i < totalStates - 1) {
        tl.to(state as HTMLElement, {
          opacity: 0,
          y: -50,
          duration: 1,
          ease: "power2.inOut",
        }, ">0.5");
      }
    });

    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div className="bg-brand-base">
      {/* Hero Narrative Container */}
      <div id="hero" ref={containerRef} className="h-[500vh] relative">
        <div ref={heroRef} className="h-screen w-full flex items-center justify-center overflow-hidden sticky top-0">
          {/* Background Narrative Elements */}
          <BackgroundNarrative gridOpacity={0.2} triggerElement={containerRef} />

          <motion.div
            className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center text-brand-muted/90"
            animate={{ y: [0, 8, 0], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <span className="text-[10px] md:text-xs uppercase tracking-[0.25em] mb-1">Scroll</span>
            <ChevronDown className="w-5 h-5 md:w-6 md:h-6" />
          </motion.div>

          <div ref={statesRef} className="relative z-10 w-full px-2 md:px-6">
            {/* State 1: Event Vision */}
            <div className="absolute inset-0 flex flex-col items-center justify-center opacity-100 translate-y-0">
              <Supertitle label="The Vision" className="mb-4 md:mb-8" />
              <h2 className="is-h2 text-center max-w-4xl mb-4 md:mb-8">
                A hub for the next <br />
                <span className="text-brand-accent">generation of tech leaders.</span>
              </h2>
              <p className="text-brand-muted text-center max-w-2xl text-sm md:text-lg leading-relaxed px-4">
                Step into ENIGMA 5.0 and experience the thrill of building under pressure, collaborating with teammates, and competing against some of the brightest minds. Tech and Non-Teach Events are designed to challenge you and help you stand out..
              </p>
            </div>

            {/* State 2: How it Works (Process) */}
            <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 translate-y-20">
              <Supertitle label="The Process" className="mb-4 md:mb-8" />
              <h2 className="is-h2 text-center mb-6 md:mb-16 uppercase tracking-tight">Select event type, <br/> select event, and register</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 w-full max-w-[95%] px-2">
                {[
                  { icon: Shield, title: "01. Select Type", desc: "Browse through our technical and non-technical categories to find your niche." },
                  { icon: Cpu, title: "02. Select Event", desc: "Choose from a variety of challenges designed to test your skills and creativity." },
                  { icon: Search, title: "03. Register", desc: "Complete the quick registration process to secure your spot in the competition." }
                ].map((item, i) => (
                  <div key={i} className="text-center group p-4 md:p-8 bg-brand-brown/30 border border-brand-brown-mid hover:border-brand-accent transition-all duration-500">
                    <div className="w-10 h-10 md:w-16 md:h-16 bg-brand-brown mx-auto mb-3 md:mb-6 flex items-center justify-center border border-brand-accent/20 group-hover:bg-brand-accent group-hover:border-brand-accent transition-all duration-500">
                      <item.icon className="w-5 h-5 md:w-8 md:h-8 text-brand-accent group-hover:text-white transition-colors" />
                    </div>
                    <h3 className="is-h3 mb-1 md:mb-4 text-brand-cream">{item.title}</h3>
                    <p className="text-brand-muted text-[10px] md:text-sm leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* State 3: Hero Title (Discovery Skills) */}
            <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 translate-y-20">
              <Supertitle label="The Ultimate Tech Experience" className="mb-4 md:mb-8" />
              <h1 className="is-h1 text-center mb-8 md:mb-12">
                Discovering <br />
                <span className="flex items-center gap-2 md:gap-4">
                  <div className="h-0.5 md:h-2 w-12 md:w-48 bg-gradient-to-r from-brand-cream to-transparent" />
                  Skill
                </span>
              </h1>
              <ParallelogramButton to="/events">Explore Events</ParallelogramButton>
            </div>
          </div>
        </div>
      </div>

      {/* Industry Section - Swiper Integration */}
      <section id="industries" className="py-20 md:py-40 bg-brand-base border-t border-brand-brown-mid relative overflow-hidden">
        <div className="absolute inset-0">
          <BackgroundNarrative gridOpacity={0.15} />
        </div>
        <div className="w-full max-w-[95%] px-4 md:px-6 mx-auto relative z-10">
          <div className="mb-12 md:mb-20">
            <Supertitle label="Operational Sectors" className="mb-4 md:mb-8" />
            <h2 className="is-h1 mb-4 md:mb-8">Challenges of <span className="text-brand-accent">Impact</span></h2>
          </div>

          <Swiper
            modules={[Autoplay, EffectFade]}
            effect="fade"
            fadeEffect={{ crossFade: true }}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            loop={true}
            className="h-auto md:h-[600px] bg-brand-brown border border-brand-brown-mid"
          >
            {industries.map((industry, i) => (
              <SwiperSlide key={i}>
                <div className="relative h-full flex flex-col md:flex-row min-h-[500px] md:min-h-0">
                  <div className="w-full md:w-1/2 h-48 sm:h-64 md:h-full relative overflow-hidden">
                    <img 
                      src={industry.image} 
                      alt={industry.title} 
                      className="w-full h-full object-cover grayscale opacity-40"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b md:bg-gradient-to-r from-transparent to-brand-brown" />
                  </div>
                  <div className="w-full md:w-1/2 p-6 sm:p-10 md:p-16 flex flex-col justify-center relative">
                    {/* Parallelogram Cap Overlay */}
                    <div className="absolute top-0 right-0 w-16 h-16 md:w-32 md:h-32 pointer-events-none">
                      <svg className="w-full h-full fill-brand-accent opacity-10" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <path d="M100 0L0 0L100 100V0Z" />
                      </svg>
                    </div>

                    <div className="w-12 h-12 md:w-16 md:h-16 bg-brand-base border border-brand-accent/20 flex items-center justify-center mb-6 md:mb-10">
                      <industry.icon className="w-6 h-6 md:w-8 md:h-8 text-brand-accent" />
                    </div>
                    <h3 className="is-h2 mb-4 md:mb-6">{industry.title}</h3>
                    <p className="text-base md:text-xl text-brand-muted leading-relaxed mb-8 md:mb-12">
                      {industry.description}
                    </p>
                   
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>

      {/* Footer Bridge */}
      <section id="contact" className="py-20 md:py-40 bg-brand-base overflow-hidden relative border-t border-brand-brown-mid">
        <div className="absolute inset-0">
          <BackgroundNarrative gridOpacity={0.15} />
        </div>
        <div className="absolute inset-0 flex items-center justify-center opacity-5 select-none pointer-events-none">
          <span className="text-[20vw] font-black tracking-tighter text-brand-cream">ENIGMA 5.0</span>
        </div>
        <div className="w-full max-w-[95%] px-4 md:px-6 mx-auto relative z-10 text-center">
          <Supertitle label="Events" className="mx-auto mb-4 md:mb-8" />
          <h2 className="is-h1 mb-8 md:mb-12">Ready to participate?</h2>
          <div className="flex justify-center">
            <ParallelogramButton to="/events">View</ParallelogramButton>
          </div>
        </div>
      </section>
    </div>
  );
}

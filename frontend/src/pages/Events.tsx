import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Cpu, Sparkles, ChevronRight } from 'lucide-react';
import EventCard from '../components/EventCard';
import { allEvents } from './EventDetails';
import Supertitle from '../components/Supertitle';

export default function Events() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<'technical' | 'non-technical' | null>(null);

  const technicalEvents = allEvents.filter(e => e.category === 'technical');
  const nonTechnicalEvents = allEvents.filter(e => e.category === 'non-technical');

  const categories = [
    {
      id: 'technical',
      title: 'Technical Events',
      description: 'Coding, Security, and AI challenges for the tech-savvy.',
      icon: Cpu,
      color: 'brand-accent',
      count: technicalEvents.length,
      image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800'
    },
    {
      id: 'non-technical',
      title: 'Non-Technical Events',
      description: 'Marketing, Debate, and Business strategy for creative minds.',
      icon: Sparkles,
      color: 'brand-orange-lt',
      count: nonTechnicalEvents.length,
      image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=800'
    }
  ];

  return (
    <div className="pt-24 sm:pt-32 md:pt-40 pb-24 bg-brand-base">
      <div className="w-full max-w-7xl px-4 sm:px-8 mx-auto">
        <div className="flex items-center justify-between mb-8 md:mb-12">
          <motion.button
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => selectedCategory ? setSelectedCategory(null) : navigate(-1)}
            className="flex items-center gap-3 text-brand-muted hover:text-brand-cream transition-colors group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-bold uppercase tracking-[0.2em] text-[10px]">
              {selectedCategory ? 'Back to Categories' : 'Go Back'}
            </span>
          </motion.button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 md:mb-20"
        >
          <Supertitle label={selectedCategory ? "Category Selected" : "Platform Sectors"} className="mb-4 md:mb-8" />
          <h1 className="is-h1 mb-4 md:mb-8">
            {selectedCategory ? (
              <>
                {selectedCategory === 'technical' ? 'Technical' : 'Non-Technical'} <span className="text-brand-accent">Intelligence</span>
              </>
            ) : (
              <>
                Choose Your <span className="text-brand-accent">Path</span>
              </>
            )}
          </h1>
          <p className="text-brand-muted text-base md:text-lg max-w-2xl leading-relaxed">
            {selectedCategory 
              ? `Explore our ${selectedCategory} challenges and find the perfect event for your skills.`
              : 'Select a category to reveal the available challenges and competitions.'}
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {!selectedCategory ? (
            <motion.div
              key="categories"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-12"
            >
              {categories.map((cat) => (
                <motion.button
                  key={cat.id}
                  whileHover={{ y: -10 }}
                  onClick={() => setSelectedCategory(cat.id as any)}
                  className="group relative h-[350px] sm:h-[400px] md:h-[500px] overflow-hidden bg-brand-brown border border-brand-brown-mid text-left"
                >
                  <div className="absolute inset-0">
                    <img 
                      src={cat.image} 
                      alt={cat.title} 
                      className="w-full h-full object-cover opacity-20 grayscale group-hover:opacity-40 group-hover:grayscale-0 transition-all duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-base via-brand-base/60 to-transparent" />
                  </div>

                  {/* Parallelogram Cap Overlay */}
                  <div className="absolute top-0 right-0 w-24 h-24 md:w-32 md:h-32 pointer-events-none z-10">
                    <svg className="w-full h-full fill-brand-accent opacity-0 group-hover:opacity-100 transition-opacity duration-500" viewBox="0 0 100 100" preserveAspectRatio="none">
                      <path d="M100 0L0 0L100 100V0Z" />
                    </svg>
                  </div>
                  
                  <div className="relative h-full p-6 sm:p-10 md:p-12 flex flex-col justify-end">
                    <div className="w-12 h-12 md:w-16 md:h-16 mb-4 md:mb-8 flex items-center justify-center bg-brand-base border border-brand-accent/20 group-hover:border-brand-accent transition-colors">
                      <cat.icon className="w-6 h-6 md:w-8 md:h-8 text-brand-accent" />
                    </div>
                    <h2 className="is-h2 mb-2 md:mb-4 group-hover:text-brand-accent transition-colors">{cat.title}</h2>
                    <p className="text-brand-muted mb-6 md:mb-10 text-sm md:text-lg leading-relaxed line-clamp-2 md:line-clamp-none">{cat.description}</p>
                    <div className="flex items-center justify-between pt-6 md:pt-8 border-t border-brand-brown-mid">
                      <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-brand-muted">
                        {cat.count} Events Available
                      </span>
                      <div className="w-10 h-10 md:w-12 md:h-12 bg-brand-accent text-white flex items-center justify-center group-hover:translate-x-2 transition-transform">
                        <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
                      </div>
                    </div>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="events-grid"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12"
            >
              {(selectedCategory === 'technical' ? technicalEvents : nonTechnicalEvents).map((event) => {
                const props = {
                  id: event.id,
                  name: event.name,
                  description: event.description,
                  image: event.image,
                  category: event.category
                };
                return <EventCard key={event.id} {...props} />;
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

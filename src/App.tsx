import React, { useState, useEffect } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'motion/react';
import { BookOpen, ShoppingBag, ArrowUp } from 'lucide-react';
import { ITINERARY_DATA } from './constants';
import { ScrapbookSection } from './components/ScrapbookSection';
import { ShoppingList } from './components/ShoppingList';
import { Navigation } from './components/Navigation';
import { cn } from './lib/utils';

export default function App() {
  const [view, setView] = useState<'itinerary' | 'shopping'>('itinerary');
  const [activeDate, setActiveDate] = useState(ITINERARY_DATA[0].date);
  const [shareUid, setShareUid] = useState<string | null>(null);

  useEffect(() => {
    // Handle URL parameters for view and sharing
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view');
    const uidParam = params.get('share');

    if (viewParam === 'shopping') {
      setView('shopping');
    }
    if (uidParam) {
      setShareUid(uidParam);
    }
  }, []);

  const handleToggleView = () => {
    const newView = view === 'itinerary' ? 'shopping' : 'itinerary';
    setView(newView);
    // Update URL without reloading
    const url = new URL(window.location.href);
    url.searchParams.set('view', newView);
    if (newView === 'itinerary') url.searchParams.delete('share');
    window.history.pushState({}, '', url);
  };

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // Handle active date intersection
  useEffect(() => {
    if (view !== 'itinerary') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveDate(entry.target.id);
          }
        });
      },
      { threshold: 0.3 }
    );

    ITINERARY_DATA.forEach((day) => {
      const el = document.getElementById(day.date);
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
    };
  }, [view]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view]);

  return (
    <div className="min-h-screen selection:bg-foudre-pink selection:text-pale-canvas overflow-x-hidden bg-pale-canvas">
      {/* Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1.5 bg-foudre-pink origin-left z-[100]"
        style={{ scaleX }}
      />

      {/* Persistent Navigation Bar */}
      <header className="fixed top-0 left-0 right-0 h-20 border-b border-deep-forest/10 bg-pale-canvas/95 backdrop-blur-sm z-[90] px-6 md:px-12 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[10px] tracking-[0.4em] uppercase font-bold text-foudre-pink leading-none mb-1">Tokyo 2026</span>
        </div>

        <div className="flex gap-2 md:gap-4">
          <button
            onClick={() => handleToggleView()}
            className={cn(
              "px-6 py-2 rounded-full text-[10px] md:text-[11px] tracking-widest font-black uppercase transition-all",
              view === 'itinerary' ? "bg-deep-forest text-pale-canvas" : "text-deep-forest/40 hover:text-deep-forest"
            )}
          >
            東京行程
          </button>
          <button
            onClick={() => handleToggleView()}
            className={cn(
              "px-6 py-2 rounded-full text-[10px] md:text-[11px] tracking-widest font-black uppercase transition-all",
              view === 'shopping' ? "bg-deep-forest text-pale-canvas" : "text-deep-forest/40 hover:text-deep-forest"
            )}
          >
            購物清單
          </button>
        </div>
      </header>

      {/* Hero Section */}
      {view === 'itinerary' && (
        <section className="flex flex-col items-center justify-center text-center px-6 pt-[140px] md:pt-40">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="z-10"
          >
            <h2 className="display-heading text-[40px] md:text-[84px] text-deep-forest mb-4 select-none">
              Explore <span className="text-foudre-pink">Tokyo</span>
            </h2>
            <div className="max-w-xl mx-auto">
              <p className="font-sans text-[10px] md:text-[12px] text-deep-forest/60 uppercase tracking-[0.3em] font-medium leading-relaxed">
                三八阿花少一隻之 HAPPY 之旅
              </p>
            </div>
          </motion.div>
        </section>
      )}

      {/* Main Content Area */}
      <main className={cn(view === 'itinerary' ? "" : "pt-24")}>
        {view === 'itinerary' ? (
          <>
            <div className="mt-[80px] md:mt-24">
              {ITINERARY_DATA.map((day, idx) => (
                <ScrapbookSection key={day.date} day={day} index={idx} />
              ))}
            </div>
            <Navigation days={ITINERARY_DATA} activeDate={activeDate} />
          </>
        ) : (
          <ShoppingList shareUid={shareUid} />
        )}
      </main>

      {/* Footer */}
      <footer className="py-14 md:py-24 bg-deep-forest text-pale-canvas px-6 md:px-12 flex flex-col items-center text-center">
        <div className="flex flex-col items-center gap-6 w-full max-w-5xl text-[10px] uppercase tracking-[0.4em] font-bold opacity-40">
          <span>&copy; 2026 TOKYO STUDIO JOURNEY</span>
        </div>
      </footer>

    </div>
  );
}

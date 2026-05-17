import React from 'react';
import { cn } from '../lib/utils';
import { DayPlan } from '../types';

interface NavigationProps {
  days: DayPlan[];
  activeDate: string;
}

export function Navigation({ days, activeDate }: NavigationProps) {
  const scrollToDate = (date: string) => {
    const element = document.getElementById(date);
    if (element) {
      element.scrollIntoView({
        behavior: "smooth"
      });
    }
  };

  return (
    <>
      {/* Desktop Vertical Nav */}
      <nav className="fixed left-6 md:left-12 top-1/2 -translate-y-1/2 z-[80] hidden lg:flex flex-col gap-4">
        {days.map((day, idx) => (
          <button
            key={day.date}
            onClick={() => scrollToDate(day.date)}
            className="group flex items-center gap-4 transition-all"
          >
            <div className={cn(
              "w-12 h-12 rounded-full border-2 flex items-center justify-center font-serif font-black text-xs transition-all duration-500",
              activeDate === day.date 
                ? "bg-foudre-pink border-foudre-pink text-pale-canvas shadow-xl scale-110" 
                : "bg-pale-canvas border-deep-forest/10 text-deep-forest/20 hover:border-foudre-pink/30"
            )}>
              {(idx + 1).toString().padStart(2, '0')}
            </div>
            <span className={cn(
              "text-[10px] uppercase tracking-[0.3em] font-black transition-all duration-500 whitespace-nowrap",
              activeDate === day.date ? "text-deep-forest opacity-100 translate-x-0" : "text-deep-forest opacity-0 -translate-x-4 group-hover:opacity-40 group-hover:translate-x-0"
            )}>
              Day {idx + 1}
            </span>
          </button>
        ))}
      </nav>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-6 left-6 right-6 z-[80] flex lg:hidden bg-deep-forest/90 backdrop-blur-md rounded-full shadow-2xl p-1 items-center justify-between border border-white/10">
        {days.map((day, idx) => (
          <button
            key={day.date}
            onClick={() => scrollToDate(day.date)}
            className={cn(
              "flex-1 py-3 px-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all",
              activeDate === day.date 
                ? "bg-foudre-pink text-pale-canvas shadow-lg" 
                : "text-pale-canvas/40"
            )}
          >
            Day {idx + 1}
          </button>
        ))}
      </nav>
    </>
  );
}

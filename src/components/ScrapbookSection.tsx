import React from 'react';
import { motion } from 'motion/react';
import { MapPin, Clock, Store } from 'lucide-react';
import { DayPlan } from '../types';
import { cn } from '../lib/utils';

interface ScrapbookSectionProps {
  day: DayPlan;
  index: number;
  key?: string;
}

export function ScrapbookSection({ day, index }: ScrapbookSectionProps) {
  return (
    <section id={day.date} className={cn(
      "py-16 px-6 max-w-7xl mx-auto relative scroll-mt-24",
      index === 2 ? "pb-16" : ""
    )}>
      {/* Day Marker */}
      <div className="flex flex-col mb-6 md:mb-8">
        <motion.span 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="display-heading text-[56px] md:text-[84px] text-foudre-pink opacity-10 select-none absolute -top-4 left-4"
        >
          Day {index + 1}
        </motion.span>
        <div className="relative z-10">
          <span className="badge-pink mb-4">
            {day.date.replace(/-/g, '/')}
          </span>
          <h2 className="display-heading text-[27px] md:text-[45px] text-deep-forest tracking-tight">
            {day.title}
          </h2>
        </div>
      </div>

      {/* Desktop Itinerary Table */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="w-full hidden md:block"
      >
        <table className="itinerary-table">
          <thead>
            <tr>
              <th className="w-24 md:w-32">時間</th>
              <th className="w-48 md:w-64">店家／景點</th>
              <th className="w-32 hidden md:table-cell">營業時間</th>
              <th className="hidden lg:table-cell">地址</th>
              <th>備註</th>
            </tr>
          </thead>
          <tbody>
            {day.items.map((item, itemIdx) => (
              <tr key={itemIdx}>
                <td className="w-24 md:w-32 font-sans font-bold text-[12px] text-deep-forest/80">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3 h-3 text-foudre-pink" />
                    {item.time}
                  </div>
                </td>
                <td className="w-48 md:w-64 font-serif font-black text-[17.1px] text-deep-forest uppercase tracking-tight">
                  {item.activity}
                </td>
                <td className="hidden md:table-cell text-xs text-deep-forest/60">
                  {item.hours}
                </td>
                <td className="hidden lg:table-cell text-xs text-deep-forest/40 max-w-xs">
                  <div className="flex items-start gap-1 text-[10px]">
                    <MapPin className="w-3 h-3 shrink-0 mt-0.5 text-foudre-pink" />
                    {item.address}
                  </div>
                </td>
                <td className="min-w-[200px] text-[15.2px] text-deep-forest/80 font-medium">
                  <div className="flex items-start gap-2">
                    <div className="w-1 self-stretch bg-bubblegum-blush shrink-0" />
                    {item.notes}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>

      {/* Mobile Card Layout */}
      <div className="md:hidden space-y-6">
        {day.items.map((item, itemIdx) => (
          <motion.div
            key={itemIdx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white p-6 rounded-[20px] shadow-sm border border-deep-forest/5"
          >
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-deep-forest/5">
              <div className="flex items-center gap-2 font-sans font-bold text-[12px] text-foudre-pink">
                <Clock className="w-3 h-3" />
                {item.time}
              </div>
              {item.hours !== '-' && (
                <div className="flex items-center gap-1.5 text-[10px] text-deep-forest/40 uppercase tracking-widest font-bold">
                  <Store className="w-3 h-3" />
                  {item.hours}
                </div>
              )}
            </div>

            <h3 className="font-serif font-black text-[17.1px] text-deep-forest uppercase tracking-tight mb-4">
              {item.activity}
            </h3>

            {item.address && (
              <a 
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.activity + ' ' + item.address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 text-[10px] text-deep-forest/40 mb-6 bg-pale-canvas p-3 rounded-lg hover:bg-ash-whisper transition-all active:scale-95"
              >
                <MapPin className="w-3 h-3 shrink-0 mt-0.5 text-foudre-pink" />
                {item.address}
              </a>
            )}

            <div className="flex items-start gap-3 bg-ash-whisper/30 p-4 rounded-xl">
              <div className="w-1 self-stretch bg-foudre-pink shrink-0" />
              <p className="text-[15.2px] text-deep-forest/80 font-medium leading-relaxed">
                {item.notes}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

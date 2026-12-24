import React from 'react';
import { motion } from 'framer-motion';
import { Home, Users, Activity, CalendarCheck2 } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'today', label: 'Today', Icon: Home },
  { id: 'squad', label: 'Squad', Icon: Users },
  { id: 'activities', label: 'Activities', Icon: Activity },
  { id: 'progress', label: 'Progress', Icon: CalendarCheck2 },
];

/**
 * Floating glassmorphic bottom navigation bar with smooth Framer Motion active pill.
 */
export default function BottomNav({ activeTab, onChangeTab }) {
  return (
    <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-30 flex justify-center">
      <nav
        aria-label="Primary Navigation"
        className="glass-nav pointer-events-auto grid w-full grid-cols-4 rounded-full px-1.5 py-1.5"
      >
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 transition-colors duration-150 ${
                active ? 'text-[#B7FF00]' : 'text-[#A4AEA5] hover:text-[#F4F7F2]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="navActivePill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#B7FF00]/[0.13]"
                />
              )}
              <Icon
                className="relative z-10 h-[19px] w-[19px]"
                strokeWidth={active ? 2.4 : 1.9}
              />
              <span className="relative z-10 text-[10px] font-bold tracking-wide">
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

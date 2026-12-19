import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';

interface LogoProps {
  dark?: boolean;
  compact?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ dark = false, compact = false }) => {
  const { lang } = useLanguage();
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl shadow-sm transition-transform duration-200 group-hover:scale-105 ${
          dark ? 'bg-limefresh-400' : 'bg-forest-700'
        }`}
      >
        <svg viewBox="0 0 40 40" className="h-6 w-6" fill="none" aria-hidden="true">
          <path
            d="M11 15h18l-2 15.5a3 3 0 0 1-3 2.5H16a3 3 0 0 1-3-2.5L11 15Z"
            fill={dark ? '#092918' : '#FAF7F0'}
          />
          <path
            d="M15 15a5 5 0 0 1 10 0"
            stroke={dark ? '#092918' : '#A3E635'}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M16.5 23.5c2.2-3 5.5-3 7 0 0 2.6-2.5 4.2-4.8 3.6-1.5-.4-2.4-1.8-2.2-3.6Z"
            fill={dark ? '#A3E635' : '#84CC16'}
          />
          <circle cx="24" cy="21" r="1.4" fill={dark ? '#FAF7F0' : '#134E2E'} />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={`text-[17px] font-extrabold tracking-tight ${
              dark ? 'text-cream-50' : 'text-forest-800'
            }`}
          >
            {lang === 'mr' ? 'वैभव सुपर मार्ट' : 'Vaibhav'}
            {lang === 'en' && (
              <span className={dark ? 'text-limefresh-300' : 'text-limefresh-600'}> Mart</span>
            )}
          </span>
          <span
            className={`mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${
              dark ? 'text-cream-300/80' : 'text-ink-muted'
            }`}
          >
            {lang === 'mr' ? 'ताजा शेजारचा किराणा' : 'Super Mart • Fresh'}
          </span>
        </div>
      )}
    </div>
  );
};

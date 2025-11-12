
import React from 'react';
import { LogoIcon } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';

interface TopBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({ searchQuery, onSearchChange }) => {
  const { t } = useLanguage();
  return (
    <header className="bg-[var(--color-secondary)] shadow-md fixed top-0 left-0 right-0 z-10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <LogoIcon className="h-8 w-8 text-[var(--color-accent)]" />
            <h1 className="text-xl font-bold text-[var(--color-text-primary)] hidden sm:block">SharePlate</h1>
          </div>
          <div className="flex-1 flex justify-center px-2 lg:ml-6 lg:justify-end">
             <div className="max-w-lg w-full lg:max-w-xs">
                 <label htmlFor="search" className="sr-only">{t('search')}</label>
                 <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                         <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <input
                        id="search"
                        name="search"
                        className="block w-full pl-10 pr-3 py-2 border border-transparent rounded-md leading-5 bg-[var(--color-tertiary)] text-[var(--color-text-primary)] placeholder-gray-400 focus:outline-none focus:bg-[var(--color-primary)] focus:border-[var(--color-border)] focus:ring-[var(--color-border)] sm:text-sm"
                        placeholder={t('search_posts_placeholder')}
                        type="search"
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                    />
                 </div>
             </div>
          </div>
        </div>
      </div>
    </header>
  );
};

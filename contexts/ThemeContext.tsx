import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';

export type Theme = 'dark' | 'light' | 'ocean';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const applyTheme = (theme: Theme) => {
    const root = window.document.body;
    root.classList.remove('theme-dark', 'theme-light', 'theme-ocean');
    root.classList.add(`theme-${theme}`);
};


export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem('shareplate_theme') as Theme | null;
    return savedTheme || 'dark';
  });

  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem('shareplate_theme', theme);
  }, [theme]);
  
  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

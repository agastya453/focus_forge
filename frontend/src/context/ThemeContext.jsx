import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();
const THEMES = ['light', 'dark', 'high-contrast'];
const THEME_LABELS = { light: '☀️ Light', dark: '🌙 Dark', 'high-contrast': '⚡ High Contrast' };

const THEME_VARS = {
  light: { '--bg-primary': '#f8fafc', '--bg-secondary': '#fff', '--text-primary': '#1e293b', '--border-color': '#e2e8f0' },
  dark: { '--bg-primary': '#0f172a', '--bg-secondary': '#1e293b', '--text-primary': '#f1f5f9', '--border-color': '#334155' },
  'high-contrast': { '--bg-primary': '#000', '--bg-secondary': '#111', '--text-primary': '#fff', '--border-color': '#fff' },
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('focusforge-theme') || 'dark');

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    Object.entries(THEME_VARS[theme] || THEME_VARS.light)
      .forEach(([key, value]) => root.style.setProperty(key, value));
    localStorage.setItem('focusforge-theme', theme);
  }, [theme]);

  const cycleTheme = () => setTheme(prev => THEMES[(THEMES.indexOf(prev) + 1) % THEMES.length]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, cycleTheme, THEMES, THEME_LABELS }}>
      {children}
    </ThemeContext.Provider>
  );
}
export const useTheme = () => {
  const c = useContext(ThemeContext);
  if (!c) throw new Error('useTheme must be used within ThemeProvider');
  return c;
};

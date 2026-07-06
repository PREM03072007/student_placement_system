import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });

  const [themePreset, setThemePreset] = useState(() => {
    return localStorage.getItem('themePreset') || 'midnight-cyber';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.setAttribute('data-theme-preset', themePreset);
    localStorage.setItem('themePreset', themePreset);
  }, [themePreset]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const changeThemePreset = (preset) => {
    setThemePreset(preset);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, themePreset, changeThemePreset }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

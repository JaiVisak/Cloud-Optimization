import { createContext, useState, useEffect, useContext } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  // Check user settings or localstorage first. Default is dark mode
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    const root = window.document.documentElement;
    
    // Reset themes
    root.classList.remove('dark-mode', 'light-mode');
    root.classList.remove('dark', 'light');

    if (theme === 'dark') {
      root.classList.add('dark-mode');
      root.classList.add('dark'); // standard Tailwind v4 dark class
    } else {
      root.classList.add('light-mode');
      root.classList.add('light');
    }

    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
export default ThemeContext;

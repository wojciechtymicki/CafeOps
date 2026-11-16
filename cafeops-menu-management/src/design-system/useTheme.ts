import { useEffect, useState } from 'react';

export type ThemeChoice = 'system' | 'light' | 'dark';

const KEY = 'cafeops-theme';
/** The designs are light, so that's the default; 'system' follows the OS. */
const DEFAULT: ThemeChoice = 'light';

function read(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' || v === 'system' ? v : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

/**
 * 'system' leaves <html> without data-theme, so tokens.css follows
 * prefers-color-scheme; 'light'/'dark' set data-theme to force one.
 */
function apply(theme: ThemeChoice) {
  const root = document.documentElement;
  if (theme === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', theme);
}

// Apply the saved (or default) theme as soon as the design system loads,
// before anything renders and whether or not the settings sheet is open.
apply(read());

/** Light/dark switch for the prototype settings. The choice is saved in this browser. */
export function useTheme(): [ThemeChoice, (t: ThemeChoice) => void] {
  const [theme, setTheme] = useState<ThemeChoice>(read);
  useEffect(() => {
    apply(theme);
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      /* storage unavailable: the choice lasts for this page only */
    }
  }, [theme]);
  return [theme, setTheme];
}

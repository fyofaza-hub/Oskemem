import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Theme = "light" | "charcoal";

const LIGHT_THEME: Theme = "light";
const DEFAULT_DARK: Theme = "charcoal";

const STORAGE_KEY = "oskemen-theme";

export const THEME_SWATCHES: Record<Theme, readonly [string, string, string]> = {
  light: ["#F6F3EF", "#FFFDFA", "#903D2B"],
  charcoal: ["#181615", "#25211F", "#F1AD84"],
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function normalizeTheme(value: string | null): Theme | null {
  switch (value) {
    case "light":
      return LIGHT_THEME;
    case "charcoal":
    case "dark":
    case "solarized-dark":
    case "panic-mode":
    case "gotham":
      return DEFAULT_DARK;
    default:
      return null;
  }
}

function systemTheme(): Theme {
  if (typeof window === "undefined") return DEFAULT_DARK;
  return window.matchMedia?.("(prefers-color-scheme: light)").matches ? LIGHT_THEME : DEFAULT_DARK;
}

function initialTheme(): Theme {
  if (typeof window === "undefined") return DEFAULT_DARK;
  const stored = normalizeTheme(window.localStorage.getItem(STORAGE_KEY));
  return stored ?? systemTheme();
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme === LIGHT_THEME ? "light" : "dark";
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = THEME_SWATCHES[theme][0];
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(initialTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const media = window.matchMedia?.("(prefers-color-scheme: light)");
    if (!media) return;
    const onChange = (event: MediaQueryListEvent) => {
      if (normalizeTheme(window.localStorage.getItem(STORAGE_KEY))) return;
      setThemeState(event.matches ? LIGHT_THEME : DEFAULT_DARK);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const setTheme = useCallback((next: Theme) => {
    window.localStorage.setItem(STORAGE_KEY, next);
    setThemeState(next);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, isLight: theme === LIGHT_THEME, isDark: theme !== LIGHT_THEME, setTheme }),
    [theme, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

interface ThemeContextValue {
  theme: Theme;
  isLight: boolean;
  isDark: boolean;
  setTheme: (theme: Theme) => void;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}

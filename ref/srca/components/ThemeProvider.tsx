import { createContext, useContext, useEffect, useState } from "react";
import { hexToHSL } from "@/lib/utils";

type Theme = "dark" | "light" | "system";

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
}

interface ThemeProviderState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  brandColor: string;
  setBrandColor: (color: string) => void;
  themeVariant: 'professional' | 'tint' | 'vibrant';
  setThemeVariant: (variant: 'professional' | 'tint' | 'vibrant') => void;
  bgMode: 'default' | 'image' | 'gradient';
  setBgMode: (mode: 'default' | 'image' | 'gradient') => void;
  bgValue: string;
  setBgValue: (value: string) => void;
  bgOverlay: number;
  setBgOverlay: (value: number) => void;
}

const ThemeProviderContext = createContext<ThemeProviderState | undefined>(undefined);

export function ThemeProvider({
  children,
  defaultTheme = "dark",
  storageKey = "ninja-theme",
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem(storageKey) as Theme) || defaultTheme
  );

  const [brandColor, setBrandColorState] = useState<string>(
    () => localStorage.getItem("ninja-brand-color") || "#ccff00" // Default Neon Lime
  );

  const [themeVariant, setThemeVariantState] = useState<'professional' | 'tint' | 'vibrant'>(
    () => (localStorage.getItem("ninja-theme-variant") as 'professional' | 'tint' | 'vibrant') || 'professional'
  );

  const [bgMode, setBgModeState] = useState<'default' | 'image' | 'gradient'>(
    () => (localStorage.getItem("ninja-bg-mode") as 'default' | 'image' | 'gradient') || 'default'
  );

  const [bgValue, setBgValueState] = useState<string>(
    () => localStorage.getItem("ninja-bg-value") || ""
  );

  const [bgOverlay, setBgOverlayState] = useState<number>(
    () => parseFloat(localStorage.getItem("ninja-bg-overlay") || "0.5")
  );

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  // Apply Brand Color & Variant
  useEffect(() => {
    const root = window.document.documentElement;
    const hsl = hexToHSL(brandColor);
    root.style.setProperty("--primary", hsl);
    root.style.setProperty("--ring", hsl);
    root.style.setProperty("--sidebar-primary", hsl);

    // Apply variant classes
    root.classList.remove('theme-professional', 'theme-tint', 'theme-vibrant');
    root.classList.add(`theme-${themeVariant}`);

    localStorage.setItem("ninja-brand-color", brandColor);
    localStorage.setItem("ninja-theme-variant", themeVariant);
  }, [brandColor, themeVariant]);

  // Persist Background Settings
  useEffect(() => {
    localStorage.setItem("ninja-bg-mode", bgMode);
    localStorage.setItem("ninja-bg-value", bgValue);
    localStorage.setItem("ninja-bg-overlay", bgOverlay.toString());
  }, [bgMode, bgValue, bgOverlay]);

  const value = {
    theme,
    setTheme: (theme: Theme) => {
      localStorage.setItem(storageKey, theme);
      setTheme(theme);
    },
    brandColor,
    setBrandColor: setBrandColorState,
    themeVariant,
    setThemeVariant: setThemeVariantState,
    bgMode,
    setBgMode: setBgModeState,
    bgValue,
    setBgValue: setBgValueState,
    bgOverlay,
    setBgOverlay: setBgOverlayState,
  };

  return (
    <ThemeProviderContext.Provider value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};

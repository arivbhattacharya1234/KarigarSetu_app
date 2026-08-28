import React, { createContext, useContext, useEffect, useState } from "react";

const AppContext = createContext(null);

const STORAGE_KEY = "karigarsetu.artisan";

export function AppProvider({ children }) {
  const [artisan, setArtisanState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const setArtisan = (a) => {
    setArtisanState(a);
    try {
      if (a) localStorage.setItem(STORAGE_KEY, JSON.stringify(a));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore storage errors */
    }
  };

  useEffect(() => {
    // keep tabs in sync if the artisan logs out elsewhere
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) {
        setArtisanState(e.newValue ? JSON.parse(e.newValue) : null);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return <AppContext.Provider value={{ artisan, setArtisan }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

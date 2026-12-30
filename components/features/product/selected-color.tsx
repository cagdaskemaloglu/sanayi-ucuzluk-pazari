"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

// Ürün sayfasında renk seçimi: fiyat seçicide seçilen renk, galeride o
// rengin fotoğraflarını göstermek için paylaşılır.
const SelectedColorContext = createContext<{
  colorKey: string | null;
  setColorKey: (key: string) => void;
}>({ colorKey: null, setColorKey: () => undefined });

export function SelectedColorProvider({ children }: { children: ReactNode }) {
  const [colorKey, setColorKey] = useState<string | null>(null);
  return (
    <SelectedColorContext.Provider value={{ colorKey, setColorKey }}>
      {children}
    </SelectedColorContext.Provider>
  );
}

export function useSelectedColor() {
  return useContext(SelectedColorContext);
}

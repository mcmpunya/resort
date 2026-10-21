"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "next-themes";
import { I18nProvider } from "@/lib/i18n";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

export type LayoutStyle = "grand" | "modern" | "cozy";

interface LayoutCtx {
  layout: LayoutStyle;
  setLayout: (l: LayoutStyle) => void;
}

const LayoutContext = createContext<LayoutCtx>({ layout: "modern", setLayout: () => {} });
export const useLayoutStyle = () => useContext(LayoutContext);

function LayoutStyleProvider({ children }: { children: React.ReactNode }) {
  const [layout, setLayoutState] = useState<LayoutStyle>("modern");

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const saved = localStorage.getItem("rs-layout") as LayoutStyle | null;
      if (saved === "grand" || saved === "modern" || saved === "cozy") {
        setLayoutState(saved);
        document.documentElement.dataset.layout = saved;
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const setLayout = (l: LayoutStyle) => {
    setLayoutState(l);
    localStorage.setItem("rs-layout", l);
    document.documentElement.dataset.layout = l;
  };

  return <LayoutContext.Provider value={{ layout, setLayout }}>{children}</LayoutContext.Provider>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: false } },
      })
  );

  return (
    <SessionProvider>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
        <QueryClientProvider client={queryClient}>
          <I18nProvider>
            <LayoutStyleProvider>{children}</LayoutStyleProvider>
          </I18nProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { useI18n, formatMoney } from "@/lib/i18n";
import { useApp, type View } from "@/store/app-store";
import { useLayoutStyle, type LayoutStyle } from "./providers";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Menu,
  Sun,
  Moon,
  Monitor,
  Languages,
  LayoutGrid,
  Crown,
  Plug,
  User,
  LogOut,
  CalendarDays,
  Home,
  BedDouble,
  Sparkles,
  Palette,
  Check,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const { t } = useI18n();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);
  if (!mounted) return <Button variant="ghost" size="icon" className="rounded-full" aria-label={t.nav.theme} />;
  const order = ["light", "dark", "system"] as const;
  const next = order[(order.indexOf(theme as any) + 1) % order.length];
  return (
    <Button
      variant="ghost"
      size="icon"
      className="rounded-full"
      onClick={() => setTheme(next)}
      aria-label={t.nav.theme}
      title={t.nav.theme}
    >
      {theme === "dark" ? <Moon className="h-5 w-5" /> : theme === "system" ? <Monitor className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
    </Button>
  );
}

function LayoutSwitcher({ compact = false }: { compact?: boolean }) {
  const { layout, setLayout } = useLayoutStyle();
  const { t } = useI18n();
  const options: { id: LayoutStyle; label: string }[] = [
    { id: "grand", label: "Grand Estate" },
    { id: "modern", label: "Modern Minimal" },
    { id: "cozy", label: "Cozy Lodge" },
  ];
  if (compact) {
    return (
      <div className="grid grid-cols-3 gap-2 w-full">
        {options.map((o) => (
          <button
            key={o.id}
            onClick={() => setLayout(o.id)}
            className={cn(
              "rounded-xl border px-3 py-2.5 text-xs font-medium transition-all",
              layout === o.id
                ? "border-gold bg-gold/10 text-foreground gold-ring"
                : "border-border hover:border-gold/50"
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    );
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full" title={t.nav.layout} aria-label={t.nav.layout}>
          <LayoutGrid className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel className="flex items-center gap-2 text-xs">
          <Palette className="h-3.5 w-3.5" /> {t.nav.layout}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {options.map((o) => (
          <DropdownMenuItem key={o.id} onClick={() => setLayout(o.id)} className="justify-between">
            {o.label}
            {layout === o.id && <Check className="h-4 w-4 text-gold" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function LanguageToggle({ compact = false, transparent = false }: { compact?: boolean; transparent?: boolean }) {
  const { lang, toggleLang } = useI18n();
  if (compact) {
    return (
      <button
        onClick={toggleLang}
        className="flex w-full items-center justify-between rounded-xl border border-border px-4 py-2.5 text-sm hover:border-gold/50"
      >
        <span className="flex items-center gap-2">
          <Languages className="h-4 w-4" /> {t_label(lang)}
        </span>
        <span className="text-xs text-muted-foreground">{lang === "en" ? "Bahasa Melayu" : "English"}</span>
      </button>
    );
  }
  return (
    <button
      onClick={toggleLang}
      className={cn(
        "relative flex h-9 items-center rounded-full border px-1 text-xs font-semibold",
        transparent ? "border-white/40" : "border-border"
      )}
      aria-label="Switch language"
      title="EN / BM"
    >
      <span
        className={cn(
          "absolute top-1 h-7 w-8 rounded-full bg-primary transition-all duration-300 ease-out",
          lang === "en" ? "left-1" : "left-[2.35rem]"
        )}
      />
      <span className={cn("relative z-10 px-2", lang === "en" ? "text-primary-foreground" : "text-muted-foreground")}>EN</span>
      <span className={cn("relative z-10 px-2", lang === "ms" ? "text-primary-foreground" : "text-muted-foreground")}>BM</span>
    </button>
  );
}

function t_label(lang: string) {
  return lang === "en" ? "English" : "Bahasa Melayu";
}

export function BrandMark({ onClick }: { onClick?: () => void }) {
  return (
    <button onClick={onClick} className="group flex items-center gap-2.5 text-left">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-105">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66l.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z" />
        </svg>
        <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-background bg-gold" />
      </span>
      <span className="leading-tight">
        <span className="block font-heading text-base font-bold tracking-wide">Rimba Serene</span>
        <span className="block text-[10px] uppercase tracking-[0.3em] text-gold">Resort · Chalet</span>
      </span>
    </button>
  );
}

export function Navbar() {
  const { t } = useI18n();
  const { view, navigate } = useApp();
  const { data: session, status } = useSession();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const isAdmin = (session?.user as any)?.role === "ADMIN";

  useEffect(() => {
    // Radix ids can diverge between SSR and hydration; render the
    // interactive cluster only after mount to keep trees identical.
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    const id = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const links: { view: View; label: string; icon: React.ReactNode }[] = [
    { view: "home", label: t.nav.home, icon: <Home className="h-4 w-4" /> },
    { view: "rooms", label: t.nav.rooms, icon: <BedDouble className="h-4 w-4" /> },
    { view: "api", label: t.nav.api, icon: <Plug className="h-4 w-4" /> },
  ];

  const go = (v: View) => {
    navigate(v);
    setMobileOpen(false);
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled ? "glass py-2 shadow-lg shadow-black/5" : "bg-gradient-to-b from-black/45 via-black/20 to-transparent py-4 text-white"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 md:px-6">
        <BrandMark onClick={() => go("home")} />

        {/* Desktop links */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <button
              key={l.view}
              onClick={() => go(l.view)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                view === l.view
                  ? scrolled
                    ? "bg-primary/10 text-primary dark:text-gold"
                    : "bg-white/20 text-white"
                  : scrolled
                    ? "hover:bg-muted"
                    : "hover:bg-white/15"
              )}
            >
              {l.label}
            </button>
          ))}
        </nav>

        {/* Right cluster — gated after mount (Radix useId hydration parity) */}
        <div className="flex items-center gap-1.5">
          {!mounted ? (
            <div className="h-9 w-[15.5rem]" aria-hidden />
          ) : (
            <>
          <div className="hidden md:block">
            <LanguageToggle transparent={!scrolled} />
          </div>
          <div className={cn("hidden md:block", !scrolled && "[&>button]:text-white [&>button]:hover:bg-white/15")}>
            <ThemeToggle />
          </div>
          <div className={cn("hidden md:block", !scrolled && "[&>div>button]:text-white [&>div>button]:hover:bg-white/15")}>
            <LayoutSwitcher />
          </div>

          {status === "loading" ? (
            <div className="h-9 w-9 animate-pulse rounded-full bg-muted" />
          ) : session ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="ml-1 rounded-full ring-2 ring-transparent transition hover:ring-gold/60" aria-label={t.nav.account}>
                  <Avatar className="h-9 w-9 border border-border">
                    <AvatarImage src={session.user?.image ?? undefined} alt={session.user?.name ?? "User"} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                      {(session.user?.name ?? "U").slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel>
                  <div className="text-sm font-semibold">{session.user?.name}</div>
                  <div className="text-xs text-muted-foreground">{session.user?.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("account")}>
                  <User className="mr-2 h-4 w-4" /> {t.nav.account}
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem onClick={() => navigate("admin")}>
                    <Crown className="mr-2 h-4 w-4 text-gold" /> {t.nav.admin}
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/" })}>
                  <LogOut className="mr-2 h-4 w-4" /> {t.nav.signOut}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button onClick={() => go("account")} className="hidden md:inline-flex rounded-full pl-4" size="sm">
              <User className="mr-1.5 h-4 w-4" /> {t.nav.signIn}
            </Button>
          )}

          {/* Book CTA */}
          <Button
            onClick={() => go("book")}
            className="ml-1 hidden rounded-full bg-gold font-semibold text-[oklch(0.2_0.03_160)] hover:bg-gold/90 sm:inline-flex"
            size="sm"
          >
            <CalendarDays className="mr-1.5 h-4 w-4" />
            {t.nav.book}
          </Button>

          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full md:hidden" aria-label="Menu">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 overflow-y-auto">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <div className="mt-2 flex flex-col gap-5">
                <BrandMark onClick={() => go("home")} />
                <nav className="flex flex-col gap-1" aria-label="Mobile">
                  {links.map((l) => (
                    <button
                      key={l.view}
                      onClick={() => go(l.view)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                        view === l.view ? "bg-primary/10 text-primary dark:text-gold" : "hover:bg-muted"
                      )}
                    >
                      {l.icon} {l.label}
                    </button>
                  ))}
                  <button
                    onClick={() => go("book")}
                    className="flex items-center gap-3 rounded-xl bg-gold px-4 py-3 text-sm font-semibold text-[oklch(0.2_0.03_160)]"
                  >
                    <CalendarDays className="h-4 w-4" /> {t.nav.book}
                  </button>
                </nav>
                <div className="leaf-divider" />
                <div className="space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t.nav.language}</div>
                  <LanguageToggle compact />
                </div>
                <div className="space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t.nav.layout}</div>
                  <LayoutSwitcher compact />
                </div>
                <div className="flex items-center gap-2">
                  <ThemeToggle />
                  <span className="text-xs text-muted-foreground">{t.nav.theme}</span>
                </div>
                <div className="leaf-divider" />
                {session ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 px-1">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                          {(session.user?.name ?? "U").slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold">{session.user?.name}</div>
                        <div className="truncate text-xs text-muted-foreground">{session.user?.email}</div>
                      </div>
                    </div>
                    <Button variant="outline" className="w-full justify-start rounded-xl" onClick={() => go("account")}>
                      <User className="mr-2 h-4 w-4" /> {t.nav.account}
                    </Button>
                    {isAdmin && (
                      <Button variant="outline" className="w-full justify-start rounded-xl" onClick={() => go("admin")}>
                        <Crown className="mr-2 h-4 w-4 text-gold" /> {t.nav.admin}
                      </Button>
                    )}
                    <Button variant="ghost" className="w-full justify-start rounded-xl" onClick={() => signOut()}>
                      <LogOut className="mr-2 h-4 w-4" /> {t.nav.signOut}
                    </Button>
                  </div>
                ) : (
                  <Button className="w-full rounded-xl" onClick={() => go("account")}>
                    <Sparkles className="mr-2 h-4 w-4" /> {t.nav.signIn}
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

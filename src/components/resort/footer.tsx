"use client";

import { useI18n } from "@/lib/i18n";
import { useApp } from "@/store/app-store";
import { BrandMark } from "./navbar";
import { MapPin, Phone, Mail, Waves, Star } from "lucide-react";
import { useSession } from "next-auth/react";
import { Crown } from "lucide-react";

export function Footer() {
  const { t } = useI18n();
  const { navigate } = useApp();
  const { data: session } = useSession();
  const isAdmin = (session?.user as any)?.role === "ADMIN";

  return (
    <footer className="mt-auto border-t border-border/60 bg-[oklch(0.26_0.04_220)] text-[oklch(0.92_0.02_95)] dark:bg-[oklch(0.13_0.025_225)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 md:px-6 lg:grid-cols-4">
        <div className="space-y-4">
          <BrandMark onClick={() => navigate("home")} />
          <p className="max-w-xs text-sm leading-relaxed text-white/70">{t.footer.aboutText}</p>
          <div className="flex items-center gap-1.5 text-gold">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} className="h-3.5 w-3.5 fill-current" />
            ))}
            <span className="ml-1 text-xs text-white/70">4.9 · 480+ reviews</span>
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-heading text-sm font-bold uppercase tracking-[0.2em] text-gold">{t.footer.explore}</h3>
          <ul className="space-y-2.5 text-sm">
            {(
              [
                ["home", t.nav.home],
                ["rooms", t.nav.rooms],
                ["book", t.nav.book],
                ["account", t.nav.account],
                ["api", t.nav.api],
              ] as const
            ).map(([v, label]) => (
              <li key={v}>
                <button onClick={() => navigate(v)} className="text-white/75 transition-colors hover:text-gold">
                  {label}
                </button>
              </li>
            ))}
            {isAdmin && (
              <li>
                <button onClick={() => navigate("admin")} className="flex items-center gap-1.5 text-gold/90 hover:text-gold">
                  <Crown className="h-3.5 w-3.5" /> {t.nav.admin}
                </button>
              </li>
            )}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-heading text-sm font-bold uppercase tracking-[0.2em] text-gold">{t.footer.legal}</h3>
          <ul className="space-y-2.5 text-sm text-white/75">
            <li>{t.footer.privacy}</li>
            <li>{t.footer.terms}</li>
            <li className="flex items-center gap-2 text-white/60">
              <Waves className="h-4 w-4 text-gold/70" /> {t.footer.builtNote}
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-heading text-sm font-bold uppercase tracking-[0.2em] text-gold">{t.footer.contact}</h3>
          <ul className="space-y-3 text-sm text-white/75">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold/80" />
              <span>{t.footer.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-gold/80" />
              <span>{t.footer.phone}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-gold/80" />
              <span>{t.footer.emailUs}</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/50">{t.footer.rights}</div>
    </footer>
  );
}

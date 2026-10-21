"use client";

import { create } from "zustand";

export type View = "home" | "rooms" | "room" | "book" | "account" | "admin" | "api";

interface AppState {
  view: View;
  roomSlug: string | null;
  /** prefill booking with check-in/out (ISO) after clicking a room CTA */
  bookingPrefill: { checkIn: string; checkOut: string; guests: number } | null;
  navigate: (view: View, opts?: { roomSlug?: string | null; bookingPrefill?: AppState["bookingPrefill"] }) => void;
  hydrate: () => void;
}

function parseHash(): { view: View; roomSlug: string | null } {
  if (typeof window === "undefined") return { view: "home", roomSlug: null };
  const h = window.location.hash.replace(/^#\/?/, "");
  const [v, param] = h.split("/");
  const views: View[] = ["home", "rooms", "room", "book", "account", "admin", "api"];
  const view = (views.includes(v as View) ? v : "home") as View;
  return { view, roomSlug: param || null };
}

export const useApp = create<AppState>((set) => ({
  view: "home",
  roomSlug: null,
  bookingPrefill: null,
  navigate: (view, opts) => {
    set({ view, roomSlug: opts?.roomSlug ?? null, bookingPrefill: opts?.bookingPrefill ?? null });
    const hash = view === "room" && opts?.roomSlug ? `#/room/${opts.roomSlug}` : `#/${view}`;
    if (typeof window !== "undefined" && window.location.hash !== hash) {
      window.history.pushState(null, "", hash);
    }
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  },
  hydrate: () => {
    const { view, roomSlug } = parseHash();
    set({ view, roomSlug });
    if (typeof window !== "undefined") {
      window.onpopstate = () => {
        const p = parseHash();
        set(p);
      };
    }
  },
}));

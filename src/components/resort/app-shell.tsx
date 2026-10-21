"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "@/store/app-store";
import { useI18n } from "@/lib/i18n";
import { Navbar } from "./navbar";
import { Footer } from "./footer";
import { HomeView } from "./home-view";
import { RoomsView } from "./rooms-view";
import { RoomDetailView } from "./room-detail-view";
import { BookingView } from "./booking-view";
import { AccountView } from "./account-view";
import { AdminView } from "./admin-view";
import { ApiDocsView } from "./api-docs-view";

const viewMotion = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -14 },
  transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
};

export function AppShell() {
  const { view, roomSlug, hydrate } = useApp();
  const { lang } = useI18n();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1" lang={lang}>
        <AnimatePresence mode="wait">
          <motion.div key={view + (roomSlug ?? "")} {...viewMotion}>
            {view === "home" && <HomeView />}
            {view === "rooms" && <RoomsView />}
            {view === "room" && (roomSlug ? <RoomDetailView slug={roomSlug} /> : <RoomsView />)}
            {view === "book" && <BookingView key={roomSlug ?? "pick"} initialRoomSlug={roomSlug} />}
            {view === "account" && <AccountView />}
            {view === "admin" && <AdminView />}
            {view === "api" && <ApiDocsView />}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}

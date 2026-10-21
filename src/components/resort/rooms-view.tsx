"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useI18n } from "@/lib/i18n";
import { useApp } from "@/store/app-store";
import type { RoomData } from "@/lib/client-types";
import { RoomCard } from "./room-card";
import { Reveal } from "./motion-primitives";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export function RoomsView() {
  const { t, loc } = useI18n();
  const { roomSlug } = useApp();
  const [filter, setFilter] = useState<"all" | "featured">("all");
  const [sort, setSort] = useState<"price" | "priceDesc" | "rating">("price");

  const roomsQ = useQuery<{ rooms: RoomData[] }>({
    queryKey: ["rooms"],
    queryFn: async () => (await fetch("/api/rooms")).json(),
  });

  const rooms = useMemo(() => {
    let list = roomsQ.data?.rooms ?? [];
    if (filter === "featured") list = list.filter((r) => r.featured);
    return [...list].sort((a, b) => {
      if (sort === "price") return a.basePrice - b.basePrice;
      if (sort === "priceDesc") return b.basePrice - a.basePrice;
      return (b.rating.avg ?? 0) - (a.rating.avg ?? 0);
    });
  }, [roomsQ.data, filter, sort]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-32 md:px-6">
      <Reveal>
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">
            <span className="h-px w-8 bg-gold/60" /> {t.rooms.title} <span className="h-px w-8 bg-gold/60" />
          </div>
          <h1 className="font-heading mt-3 text-4xl font-bold md:text-5xl">{t.rooms.title}</h1>
          <p className="mt-3 text-lg text-muted-foreground">{t.rooms.subtitle}</p>
        </div>
      </Reveal>

      {/* Filter / sort bar */}
      <Reveal delay={1}>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3">
          <div className="flex gap-2">
            <Button variant={filter === "all" ? "default" : "ghost"} size="sm" className="rounded-full" onClick={() => setFilter("all")}>
              {t.rooms.filterAll}
            </Button>
            <Button variant={filter === "featured" ? "default" : "ghost"} size="sm" className="rounded-full" onClick={() => setFilter("featured")}>
              ★ {t.rooms.filterFeatured}
            </Button>
          </div>
          <Select value={sort} onValueChange={(v) => setSort(v as any)}>
            <SelectTrigger className="w-56 rounded-full border-border" aria-label="Sort">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="price">{t.rooms.sortPrice}</SelectItem>
              <SelectItem value="priceDesc">{t.rooms.sortPriceDesc}</SelectItem>
              <SelectItem value="rating">{t.rooms.sortRating}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Reveal>

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {roomsQ.isLoading &&
          [1, 2, 3, 4, 5].map((i) => <div key={i} className="h-96 animate-pulse rounded-2xl bg-muted" />)}
        {rooms.map((r, i) => (
          <motion.div
            key={r.slug}
            layout
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
          >
            <RoomCard room={r} index={i} />
          </motion.div>
        ))}
      </div>
      {!roomsQ.isLoading && rooms.length === 0 && (
        <p className="py-20 text-center text-muted-foreground">{t.common.loading}</p>
      )}
    </div>
  );
}

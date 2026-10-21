"use client";

import { motion } from "framer-motion";
import { useI18n, formatMoney } from "@/lib/i18n";
import { useApp } from "@/store/app-store";
import type { RoomData } from "@/lib/client-types";
import { StarRating } from "./motion-primitives";
import { BedDouble, Bath, Users, Maximize, Rotate3d, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function RoomCard({ room, index = 0 }: { room: RoomData; index?: number }) {
  const { t, lang, loc } = useI18n();
  const { navigate } = useApp();

  const name = loc(room.nameEn, room.nameMs);
  const tagline = loc(room.taglineEn, room.taglineMs);

  return (
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-xl hover:shadow-primary/10"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={room.images[0] || "/images/hero-pano.png"}
          alt={name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

        <div className="absolute left-3 top-3 flex gap-2">
          {room.featured && (
            <Badge className="bg-gold text-[oklch(0.2_0.03_160)] hover:bg-gold border-0 text-[10px] font-bold uppercase tracking-wider">
              ★ {lang === "ms" ? "Utama" : "Featured"}
            </Badge>
          )}
          {room.panoramaImage && (
            <Badge className="border-0 bg-black/50 text-white backdrop-blur-sm text-[10px] font-bold tracking-wider">
              <Rotate3d className="mr-1 h-3 w-3" /> 360°
            </Badge>
          )}
        </div>

        {/* Rating chip */}
        {room.rating.avg != null && (
          <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 backdrop-blur-md">
            <StarRating rating={room.rating.avg} size={12} />
            <span className="text-xs font-semibold text-white">{room.rating.avg.toFixed(1)}</span>
            <span className="text-[10px] text-white/70">({room.rating.count})</span>
          </div>
        )}

        {/* Price */}
        <div className="absolute bottom-3 left-4 text-white">
          <div className="text-[11px] uppercase tracking-wider opacity-80">{t.rooms.from}</div>
          <div className="font-heading text-2xl font-bold drop-shadow-md">
            {formatMoney(room.basePrice, room.currency)}
            <span className="text-xs font-normal opacity-80"> {t.rooms.perNight}</span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-heading text-xl font-semibold">{name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{tagline}</p>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-gold" /> {room.maxGuests} {t.rooms.guests}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BedDouble className="h-3.5 w-3.5 text-gold" /> {room.bedrooms} {t.rooms.bedrooms}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Bath className="h-3.5 w-3.5 text-gold" /> {room.baths} {t.rooms.baths}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Maximize className="h-3.5 w-3.5 text-gold" /> {room.sizeSqm} m²
          </span>
        </div>

        <div className="mt-5 flex gap-2 pt-1">
          <Button
            className="flex-1 rounded-full"
            onClick={() => navigate("room", { roomSlug: room.slug })}
            aria-label={`${t.rooms.viewDetails}: ${name}`}
          >
            {t.rooms.viewDetails} <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="rounded-full px-3"
            title={t.rooms.bookNow}
            onClick={() => navigate("book", { roomSlug: room.slug })}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          </Button>
        </div>
      </div>
    </motion.article>
  );
}

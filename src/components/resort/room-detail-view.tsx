"use client";

import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { useI18n, formatMoney, formatDate } from "@/lib/i18n";
import { useApp } from "@/store/app-store";
import type { RoomData, ReviewData, QuoteData } from "@/lib/client-types";
import { Panorama360 } from "./panorama-360";
import { Reveal, StarRating } from "./motion-primitives";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft, Users, BedDouble, Bath, Maximize, CalendarDays, Rotate3d,
  TrendingDown, TrendingUp, Sparkles, ImageIcon, ChevronDown, Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

function iso(d: Date) {
  return d.toISOString().slice(0, 10);
}
function parseISO(s: string) {
  return new Date(`${s.slice(0, 10)}T00:00:00.000Z`);
}

export function RoomDetailView({ slug }: { slug: string }) {
  const { t, lang, loc } = useI18n();
  const { navigate } = useApp();
  const { data: session } = useSession();
  const qc = useQueryClient();

  const [checkIn, setCheckIn] = useState<Date | undefined>();
  const [checkOut, setCheckOut] = useState<Date | undefined>();
  const [guests, setGuests] = useState("2");
  const [activeImg, setActiveImg] = useState(0);
  const [showAllNights, setShowAllNights] = useState(false);

  const detailQ = useQuery<{ room: RoomData; holidays: { date: string; nameEn: string; nameMs: string }[]; reviews: ReviewData[] }>({
    queryKey: ["room", slug],
    queryFn: async () => (await fetch(`/api/rooms/${slug}`)).json(),
  });

  const room = detailQ.data?.room;
  const reviews = detailQ.data?.reviews ?? [];

  const quoteQ = useQuery<{ quote: QuoteData }>({
    queryKey: ["quote", slug, checkIn ? iso(checkIn) : "", checkOut ? iso(checkOut) : ""],
    queryFn: async () => {
      const res = await fetch("/api/pricing/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomSlug: slug, checkIn: iso(checkIn!), checkOut: iso(checkOut!) }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Quote failed");
      return res.json();
    },
    enabled: Boolean(checkIn && checkOut && checkOut > checkIn),
  });

  const reviewMutation = useMutation({
    mutationFn: async (data: { rating: number; title: string; comment: string }) => {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomSlug: slug, ...data }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success(t.rooms.reviewThanks);
      setReviewTitle("");
      setReviewComment("");
      setReviewStars(0);
      qc.invalidateQueries({ queryKey: ["room", slug] });
      qc.invalidateQueries({ queryKey: ["reviews"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const [reviewStars, setReviewStars] = useState(0);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");

  const distribution = useMemo(() => {
    const dist = [0, 0, 0, 0, 0];
    reviews.forEach((r) => {
      dist[Math.min(5, Math.max(1, r.rating)) - 1] += 1;
    });
    return dist.reverse(); // 5 → 1
  }, [reviews]);

  if (detailQ.isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-32 md:px-6">
        <Skeleton className="mb-6 h-12 w-2/3" />
        <Skeleton className="h-[420px] w-full rounded-2xl" />
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <Skeleton className="h-64 lg:col-span-2" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }
  if (!room) {
    return (
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-32 text-center md:px-6">
        <p className="text-muted-foreground">{t.common.error}</p>
        <Button className="mt-4 rounded-full" onClick={() => navigate("rooms")}>
          {t.rooms.backToRooms}
        </Button>
      </div>
    );
  }

  const name = loc(room.nameEn, room.nameMs);
  const amenities = loc(JSON.stringify(room.amenitiesEn), JSON.stringify(room.amenitiesMs));
  let amenityList: string[] = [];
  try {
    amenityList = JSON.parse(amenities);
  } catch {}

  const quote = quoteQ.data?.quote;
  const validDates = checkIn && checkOut && checkOut > checkIn;

  const reserve = () => {
    navigate("book", {
      roomSlug: slug,
      bookingPrefill: {
        checkIn: checkIn ? iso(checkIn) : "",
        checkOut: checkOut ? iso(checkOut) : "",
        guests: Number(guests) || 2,
      },
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-28 md:px-6">
      {/* Header */}
      <Reveal>
        <button onClick={() => navigate("rooms")} className="mb-5 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> {t.rooms.backToRooms}
        </button>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {room.featured && (
                <Badge className="border-0 bg-gold text-[oklch(0.2_0.04_220)]">★ {t.rooms.filterFeatured}</Badge>
              )}
              {room.panoramaImage && (
                <Badge variant="outline" className="border-gold/50 text-gold">
                  <Rotate3d className="mr-1 h-3 w-3" /> {t.rooms.view360}
                </Badge>
              )}
            </div>
            <h1 className="font-heading mt-2 text-4xl font-bold md:text-5xl">{name}</h1>
            <p className="mt-2 text-muted-foreground">{loc(room.taglineEn, room.taglineMs)}</p>
          </div>
          {room.rating.avg != null && (
            <div className="flex items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3">
              <StarRating rating={room.rating.avg} size={16} />
              <div className="text-sm">
                <span className="font-bold">{room.rating.avg.toFixed(1)}</span>
                <span className="text-muted-foreground"> · {room.rating.count} {t.rooms.rating}</span>
              </div>
            </div>
          )}
        </div>
      </Reveal>

      {/* Panorama */}
      {room.panoramaImage && (
        <Reveal delay={1} className="mt-8">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-gold">
            <Rotate3d className="h-4 w-4" /> {t.rooms.panoramaTitle}
          </div>
          <Panorama360
            src={room.panoramaImage}
            alt={`${name} — 360° virtual tour`}
            hint={t.rooms.panoramaHint}
            autoRotateLabel={t.rooms.panoramaAuto}
            fullscreenLabel={t.rooms.panoramaFullscreen}
          />
        </Reveal>
      )}

      {/* Gallery */}
      <Reveal delay={1} className="mt-4">
        <div className="grid grid-cols-4 gap-3">
          {room.images.map((img, i) => (
            <button
              key={img + i}
              onClick={() => setActiveImg(i)}
              className={cn(
                "relative overflow-hidden rounded-xl transition-all",
                activeImg === i ? "ring-2 ring-gold gold-ring" : "opacity-75 hover:opacity-100"
              )}
              aria-label={`Photo ${i + 1}`}
            >
              <img src={img} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
            </button>
          ))}
        </div>
        <div className="mt-3 overflow-hidden rounded-2xl">
          <AnimatePresence mode="wait">
            <motion.img
              key={activeImg}
              src={room.images[activeImg]}
              alt={name}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="aspect-[21/9] w-full object-cover"
            />
          </AnimatePresence>
        </div>
      </Reveal>

      {/* Main grid */}
      <div className="mt-10 grid gap-10 lg:grid-cols-5">
        {/* Left: about + amenities + reviews */}
        <div className="space-y-10 lg:col-span-3">
          <Reveal>
            <section aria-label={t.rooms.about}>
              <h2 className="font-heading text-2xl font-semibold">{t.rooms.about}</h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">{loc(room.descEn, room.descMs)}</p>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { icon: <Users className="h-4 w-4" />, v: `${room.maxGuests}`, l: t.rooms.guests },
                  { icon: <BedDouble className="h-4 w-4" />, v: `${room.bedrooms}`, l: t.rooms.bedrooms },
                  { icon: <Bath className="h-4 w-4" />, v: `${room.baths}`, l: t.rooms.baths },
                  { icon: <Maximize className="h-4 w-4" />, v: `${room.sizeSqm} m²`, l: t.rooms.size },
                ].map((m) => (
                  <div key={m.l} className="rounded-2xl border border-border bg-card p-4 text-center">
                    <div className="mx-auto mb-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-gold/15 text-gold">{m.icon}</div>
                    <div className="font-bold">{m.v}</div>
                    <div className="text-[11px] text-muted-foreground">{m.l}</div>
                  </div>
                ))}
              </div>
            </section>
          </Reveal>

          <Reveal>
            <section aria-label={t.rooms.amenities}>
              <h2 className="font-heading text-2xl font-semibold">{t.rooms.amenities}</h2>
              <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {amenityList.map((a) => (
                  <li key={a} className="flex items-center gap-2.5 rounded-xl border border-border/70 bg-card px-4 py-3 text-sm">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary dark:text-gold">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    {a}
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>

          {/* Reviews */}
          <Reveal>
            <section aria-label={t.rooms.reviewsSection}>
              <h2 className="font-heading text-2xl font-semibold">{t.rooms.reviewsSection}</h2>

              {reviews.length > 0 && (
                <div className="mt-5 grid gap-6 rounded-2xl border border-border bg-card p-6 sm:grid-cols-[auto_1fr]">
                  <div className="text-center sm:pr-6">
                    <div className="font-heading text-5xl font-bold text-gold">{(room.rating.avg ?? 0).toFixed(1)}</div>
                    <div className="mt-1"><StarRating rating={room.rating.avg ?? 0} size={14} /></div>
                    <div className="mt-1 text-xs text-muted-foreground">{room.rating.count} {t.rooms.rating}</div>
                  </div>
                  <div className="flex flex-col justify-center gap-1.5">
                    {distribution.map((count, idx) => {
                      const stars = 5 - idx;
                      const pct = reviews.length ? (count / reviews.length) * 100 : 0;
                      return (
                        <div key={stars} className="flex items-center gap-2 text-xs">
                          <span className="w-8 text-right font-semibold">{stars}★</span>
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: `${pct}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.8, delay: idx * 0.08 }}
                              className="h-full rounded-full bg-gold"
                            />
                          </div>
                          <span className="w-6 text-muted-foreground">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-5 space-y-4">
                {reviews.map((r) => (
                  <motion.article key={r.id} whileHover={{ x: 4 }} className="rounded-2xl border border-border bg-card p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 font-bold text-primary dark:text-gold">
                          {r.authorName.slice(0, 1).toUpperCase()}
                        </span>
                        <div>
                          <div className="text-sm font-semibold">{r.authorName}</div>
                          <StarRating rating={r.rating} size={11} />
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground">{formatDate(r.createdAt, lang)}</span>
                    </div>
                    <h3 className="font-heading mt-3 font-semibold">{r.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{r.comment}</p>
                  </motion.article>
                ))}
                {reviews.length === 0 && <p className="text-sm text-muted-foreground">{t.rooms.noReviews}</p>}
              </div>

              {/* Write review */}
              <div className="mt-6 rounded-2xl border border-dashed border-gold/40 bg-gold/5 p-6">
                {session ? (
                  <>
                    <h3 className="font-heading text-lg font-semibold">{t.rooms.writeReview}</h3>
                    <div className="mt-3">
                      <span className="text-sm text-muted-foreground">{t.rooms.yourRating}</span>
                      <div className="mt-1"><StarRating rating={reviewStars} size={26} interactive onChange={setReviewStars} /></div>
                    </div>
                    <Input
                      className="mt-3 rounded-xl"
                      placeholder={t.rooms.reviewTitle}
                      value={reviewTitle}
                      onChange={(e) => setReviewTitle(e.target.value)}
                    />
                    <Textarea
                      className="mt-3 rounded-xl"
                      placeholder={t.rooms.reviewComment}
                      rows={3}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                    />
                    <Button
                      className="mt-3 rounded-full"
                      disabled={reviewMutation.isPending || !reviewStars || !reviewTitle.trim() || !reviewComment.trim()}
                      onClick={() => reviewMutation.mutate({ rating: reviewStars, title: reviewTitle, comment: reviewComment })}
                    >
                      {reviewMutation.isPending ? t.common.loading : t.rooms.submitReview}
                    </Button>
                  </>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-muted-foreground">{t.rooms.loginToReview}</p>
                    <Button variant="outline" className="rounded-full" onClick={() => navigate("account")}>
                      {t.nav.signIn}
                    </Button>
                  </div>
                )}
              </div>
            </section>
          </Reveal>
        </div>

        {/* Right: booking widget */}
        <div className="lg:col-span-2">
          <div className="sticky top-24 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xl shadow-primary/5">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-xs uppercase tracking-wider text-muted-foreground">{t.rooms.from}</span>
                <div className="font-heading text-3xl font-bold">
                  {formatMoney(room.basePrice, room.currency)}
                  <span className="text-sm font-normal text-muted-foreground"> {t.rooms.perNight}</span>
                </div>
              </div>
              {room.rating.avg != null && <StarRating rating={room.rating.avg} size={14} />}
            </div>

            <div className="leaf-divider" />

            {/* Dates */}
            <div className="grid grid-cols-2 gap-3">
              <Popover>
                <PopoverTrigger asChild>
                  <button className="rounded-xl border border-border bg-background px-3 py-2.5 text-left text-sm hover:border-gold/50">
                    <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">{t.booking.checkIn}</span>
                    <span className="font-semibold">{checkIn ? formatDate(checkIn, lang) : "—"}</span>
                  </button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={checkIn}
                    onSelect={(d) => {
                      setCheckIn(d);
                      if (d && (!checkOut || checkOut <= d)) {
                        const next = new Date(d.getTime() + 86_400_000);
                        setCheckOut(next);
                      }
                    }}
                    disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <Popover>
                <PopoverTrigger asChild>
                  <button className="rounded-xl border border-border bg-background px-3 py-2.5 text-left text-sm hover:border-gold/50">
                    <span className="block text-[11px] uppercase tracking-wider text-muted-foreground">{t.booking.checkOut}</span>
                    <span className="font-semibold">{checkOut ? formatDate(checkOut, lang) : "—"}</span>
                  </button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={checkOut}
                    onSelect={(d) => d && setCheckOut(d)}
                    disabled={(d) => d <= (checkIn ?? new Date(new Date().setHours(0, 0, 0, 0)))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <Select value={guests} onValueChange={setGuests}>
              <SelectTrigger className="rounded-xl" aria-label={t.rooms.guestsLabel}>
                <Users className="mr-2 h-4 w-4 text-gold" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: room.maxGuests }).map((_, i) => (
                  <SelectItem key={i + 1} value={String(i + 1)}>
                    {i + 1} {i === 0 ? t.rooms.guest.replace(/s$/, "") : t.rooms.guests}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Quote */}
            <AnimatePresence mode="wait">
              {validDates && quote ? (
                <motion.div
                  key="quote"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="rounded-xl bg-muted/70 p-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold">{t.rooms.quoteTitle}</span>
                      {quoteQ.isFetching && <span className="text-xs text-muted-foreground">{t.common.loading}</span>}
                    </div>
                    <div className="mt-3 max-h-52 space-y-2 overflow-y-auto pr-1">
                      {(showAllNights ? quote.nights : quote.nights.slice(0, 4)).map((n) => (
                        <div key={n.date} className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="text-muted-foreground">{formatDate(n.date, lang)}</span>
                          <span className="flex items-center gap-1.5">
                            {n.appliedRules.map((ar, idx) => (
                              <span
                                key={idx}
                                title={ar.name}
                                className={cn(
                                  "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                                  ar.kind === "DISCOUNT" ? "bg-green-600/15 text-green-700 dark:text-green-400" : "bg-orange-600/15 text-orange-700 dark:text-orange-400"
                                )}
                              >
                                {ar.kind === "DISCOUNT" ? <TrendingDown className="h-2.5 w-2.5" /> : <TrendingUp className="h-2.5 w-2.5" />}
                                {ar.name.length > 18 ? ar.name.slice(0, 18) + "…" : ar.name}
                              </span>
                            ))}
                          </span>
                          <span className={cn("font-semibold", n.price !== n.basePrice && (n.price < n.basePrice ? "text-green-600 dark:text-green-400" : "text-orange-600 dark:text-orange-400"))}>
                            {formatMoney(n.price, quote.currency)}
                          </span>
                        </div>
                      ))}
                    </div>
                    {quote.nights.length > 4 && (
                      <button onClick={() => setShowAllNights((v) => !v)} className="mt-1.5 inline-flex items-center gap-1 text-xs text-gold hover:underline">
                        {showAllNights ? "−" : "+"} {quote.nights.length - 4} {lang === "ms" ? "malam lagi" : "more nights"}
                        <ChevronDown className={cn("h-3 w-3 transition-transform", showAllNights && "rotate-180")} />
                      </button>
                    )}
                    <div className="mt-3 space-y-1.5 border-t border-border pt-3 text-sm">
                      <div className="flex justify-between text-muted-foreground">
                        <span>{t.booking.summary}</span>
                        <span>{formatMoney(quote.subtotal, quote.currency)}</span>
                      </div>
                      {quote.totalSavings > 0 && (
                        <div className="flex justify-between text-green-600 dark:text-green-400">
                          <span className="inline-flex items-center gap-1"><TrendingDown className="h-3.5 w-3.5" /> {t.admin.discount}</span>
                          <span>−{formatMoney(quote.totalSavings, quote.currency)}</span>
                        </div>
                      )}
                      {quote.totalSurcharges > 0 && (
                        <div className="flex justify-between text-orange-600 dark:text-orange-400">
                          <span className="inline-flex items-center gap-1"><TrendingUp className="h-3.5 w-3.5" /> {t.admin.surcharge}</span>
                          <span>+{formatMoney(quote.totalSurcharges, quote.currency)}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold">
                        <span>{t.rooms.quoteTotal}</span>
                        <span>{formatMoney(quote.total, quote.currency)}</span>
                      </div>
                      <div className="text-right text-[11px] text-muted-foreground">
                        {t.rooms.quoteAvg}: {formatMoney(quote.avgNightly, quote.currency)} · {quote.nightsCount} {t.rooms.nights}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="noquote" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                  <CalendarDays className="mx-auto mb-2 h-6 w-6 text-gold/60" />
                  {t.rooms.selectDates}
                </motion.div>
              )}
            </AnimatePresence>

            <Button size="lg" className="w-full rounded-full bg-gold text-base font-semibold text-[oklch(0.2_0.04_220)] hover:bg-gold/90" onClick={reserve}>
              <Sparkles className="mr-2 h-5 w-5" />
              {validDates ? t.rooms.bookThisRoom : t.rooms.checkAvailability}
            </Button>
            <p className="text-center text-[11px] text-muted-foreground">
              <ImageIcon className="mr-1 inline h-3 w-3" />
              {formatMoney(room.basePrice, room.currency)} {t.rooms.perNight} · {room.maxGuests} {t.rooms.guests} max
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

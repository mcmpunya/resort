"use client";

import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { useI18n, formatMoney, formatDate } from "@/lib/i18n";
import { useApp } from "@/store/app-store";
import type { RoomData, AvailabilityRoom, AvailabilityResponse } from "@/lib/client-types";
import { Reveal, StarRating } from "./motion-primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  CheckCircle2,
  CalendarDays,
  Users,
  TrendingDown,
  TrendingUp,
  PartyPopper,
  Mail,
  ArrowLeft,
  ArrowRight,
  Search,
  BedDouble,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";

function iso(d: Date) {
  return d.toISOString().slice(0, 10);
}

interface BookingResult {
  booking: { reference: string; total: number; currency: string; guestEmail: string };
  email: { ok: boolean; simulated: boolean };
}

export function BookingView({ initialRoomSlug }: { initialRoomSlug: string | null }) {
  const { t, lang, loc } = useI18n();
  const { navigate, bookingPrefill } = useApp();
  const { data: session } = useSession();
  const qc = useQueryClient();

  const prefilled =
    bookingPrefill?.checkIn && bookingPrefill?.checkOut ? bookingPrefill : null;

  const [roomSlug, setRoomSlug] = useState<string | null>(null);
  const [checkIn, setCheckIn] = useState<Date | undefined>(
    prefilled ? new Date(prefilled.checkIn) : undefined
  );
  const [checkOut, setCheckOut] = useState<Date | undefined>(
    prefilled ? new Date(prefilled.checkOut) : undefined
  );
  const [guests, setGuests] = useState(prefilled ? String(prefilled.guests) : "2");
  const [step, setStep] = useState<"dates" | "rooms" | "details" | "done">(
    prefilled ? "rooms" : "dates"
  );
  const [search, setSearch] = useState<{ checkIn: string; checkOut: string; guests: number } | null>(
    prefilled
      ? { checkIn: prefilled.checkIn, checkOut: prefilled.checkOut, guests: prefilled.guests }
      : null
  );
  const [result, setResult] = useState<BookingResult | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  // Derived: prefill from session without cascading effects
  const nameValue = name || session?.user?.name || "";
  const emailValue = email || session?.user?.email || "";
  const guestsNum = Number(guests) || 2;

  const roomsQ = useQuery<{ rooms: RoomData[] }>({
    queryKey: ["rooms"],
    queryFn: async () => (await fetch("/api/rooms")).json(),
  });
  const room = useMemo(() => roomsQ.data?.rooms.find((r) => r.slug === roomSlug), [roomsQ.data, roomSlug]);

  // 1..(largest chalet capacity, capped at 10) for the party-size selector
  const maxCapacity = useMemo(() => {
    const caps = (roomsQ.data?.rooms ?? []).map((r) => r.maxGuests);
    return Math.min(10, Math.max(2, ...caps, 2));
  }, [roomsQ.data]);

  const availQ = useQuery<AvailabilityResponse>({
    queryKey: ["avail", search?.checkIn, search?.checkOut, search?.guests],
    queryFn: async () => {
      const res = await fetch("/api/availability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(search),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Search failed");
      return res.json();
    },
    enabled: Boolean(search),
  });

  const availRooms = availQ.data?.rooms ?? [];
  const selectable = useMemo(
    () =>
      availRooms
        .filter((r) => r.available && r.fitsGuests)
        .sort((a, b) => (a.quote?.total ?? 0) - (b.quote?.total ?? 0)),
    [availRooms]
  );
  const unavailableRooms = useMemo(
    () => availRooms.filter((r) => !(r.available && r.fitsGuests)),
    [availRooms]
  );
  const selected = useMemo(
    () => availRooms.find((r) => r.slug === roomSlug) ?? null,
    [availRooms, roomSlug]
  );

  const validDates = Boolean(checkIn && checkOut && checkOut > checkIn);
  const nightsPreview =
    checkIn && checkOut ? Math.round((checkOut.getTime() - checkIn.getTime()) / 86_400_000) : 0;

  const runSearch = () => {
    if (!validDates) {
      toast.error(t.booking.errDates);
      return;
    }
    setSearch({ checkIn: iso(checkIn!), checkOut: iso(checkOut!), guests: guestsNum });
    setRoomSlug(null);
    setStep("rooms");
  };

  const bookMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomSlug,
          checkIn: search?.checkIn,
          checkOut: search?.checkOut,
          guests: search?.guests ?? guestsNum,
          guestName: nameValue,
          guestEmail: emailValue,
          guestPhone: phone,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Booking failed");
      return data as BookingResult;
    },
    onSuccess: (data) => {
      setResult(data);
      setStep("done");
      qc.invalidateQueries({ queryKey: ["bookings"] });
      qc.invalidateQueries({ queryKey: ["avail"] });
      if (!data.email.ok) toast.warning(t.booking.emailFailed);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  /* ---------- Success screen ---------- */
  if (step === "done" && result) {
    return (
      <div className="mx-auto max-w-2xl px-4 pb-24 pt-40 text-center md:px-6">
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 14 }}
          className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-green-600/15 text-green-600 dark:text-green-400"
        >
          <PartyPopper className="h-12 w-12" />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h1 className="font-heading text-3xl font-bold md:text-4xl">{t.booking.successTitle}</h1>
          <div className="mt-8 rounded-2xl border border-border bg-card p-8 text-left shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground">{t.booking.successRef}</div>
                <div className="font-mono text-xl font-bold text-gold">{result.booking.reference}</div>
              </div>
              <div className="text-right">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">{t.rooms.quoteTotal}</div>
                <div className="font-heading text-2xl font-bold">{formatMoney(result.booking.total, result.booking.currency)}</div>
              </div>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">{t.booking.stay}</span><span className="font-semibold">{selected ? loc(selected.nameEn, selected.nameMs) : room ? loc(room.nameEn, room.nameMs) : roomSlug}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">{t.booking.checkIn}</span><span className="font-semibold">{search ? `${formatDate(new Date(search.checkIn), lang)} · 14:00` : ""}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">{t.booking.checkOut}</span><span className="font-semibold">{search ? `${formatDate(new Date(search.checkOut), lang)} · 12:00` : ""}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">{t.booking.guestsTotal}</span><span className="font-semibold">{search?.guests ?? guestsNum}</span></div>
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-green-600/10 p-3 text-sm text-green-700 dark:text-green-400">
              <Mail className="h-4 w-4 shrink-0" />
              <span>
                {t.booking.successEmail} <strong>{result.booking.guestEmail}</strong>
                {result.email.simulated && " (simulated — set RESEND_API_KEY for live delivery)"}
              </span>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">{t.booking.successNote}</p>
          <div className="mt-6 flex justify-center gap-3">
            <Button className="rounded-full" onClick={() => navigate("home")}>{t.nav.home}</Button>
            <Button variant="outline" className="rounded-full" onClick={() => { setResult(null); setSearch(null); setRoomSlug(null); setStep("dates"); }}>
              {t.booking.bookAnother}
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  /* ---------- Stepper ---------- */
  const stepOrder = ["dates", "rooms", "details"] as const;
  const stepLabels = [t.booking.steps.dates, t.booking.steps.rooms, t.booking.steps.details];
  const stepIdx = stepOrder.indexOf(step as (typeof stepOrder)[number]);

  const stepper = (
    <div className="mb-10 flex items-center justify-center gap-2">
      {stepOrder.map((s, i) => (
        <div key={s} className="flex items-center gap-2">
          <div
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors",
              i < stepIdx || step === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            )}
          >
            {i < stepIdx ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
          </div>
          <span className={cn("text-sm font-medium", step === s ? "" : "text-muted-foreground")}>
            {stepLabels[i]}
          </span>
          {i < stepOrder.length - 1 && <div className="mx-2 h-px w-10 bg-border" />}
        </div>
      ))}
    </div>
  );

  /* ---------- Step 1: dates ---------- */
  if (step === "dates") {
    return (
      <div className="mx-auto max-w-5xl px-4 pb-24 pt-32 md:px-6">
        <Reveal>
          <h1 className="font-heading text-center text-4xl font-bold">{t.booking.title}</h1>
          <p className="mt-2 text-center text-muted-foreground">{t.rooms.subtitle}</p>
        </Reveal>
        <div className="mt-10">{stepper}</div>
        <AnimatePresence mode="wait">
          <motion.div
            key="dates"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            className="grid gap-8 lg:grid-cols-2"
          >
            {/* Dates + party form */}
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-heading mb-4 flex items-center gap-2 text-lg font-semibold">
                <CalendarDays className="h-5 w-5 text-gold" /> {t.booking.chooseDates}
              </h3>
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
                        if (d && (!checkOut || checkOut <= d)) setCheckOut(new Date(d.getTime() + 86_400_000));
                      }}
                      disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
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
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="mt-3">
                <Select value={guests} onValueChange={setGuests}>
                  <SelectTrigger className="rounded-xl" aria-label={t.booking.guestsTotal}>
                    <Users className="mr-2 h-4 w-4 text-gold" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: maxCapacity }).map((_, i) => (
                      <SelectItem key={i + 1} value={String(i + 1)}>
                        {i + 1} {i === 0 ? t.rooms.guest.replace(/s$/, "") : t.rooms.guests}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button size="lg" className="mt-5 w-full rounded-full" disabled={!validDates} onClick={runSearch}>
                <Search className="mr-2 h-4 w-4" />
                {t.booking.searchCta}
              </Button>
              <p className="mt-3 text-center text-xs text-muted-foreground">
                {validDates
                  ? `${nightsPreview} ${t.rooms.nights} · ${guestsNum} ${t.rooms.guests}`
                  : t.rooms.selectDates}
              </p>
            </div>

            {/* Side visual */}
            <div className="relative hidden overflow-hidden rounded-2xl border border-border lg:block">
              <img src="/images/story-exterior.png" alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-0 p-6 text-white">
                <div className="font-heading text-2xl font-bold">{t.booking.title}</div>
                <p className="mt-1 text-sm opacity-85">{t.booking.successNote}</p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  /* ---------- Step 2: availability list ---------- */
  if (step === "rooms") {
    return (
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-32 md:px-6">
        <Reveal>
          <h1 className="font-heading text-center text-4xl font-bold">{t.booking.title}</h1>
        </Reveal>
        <div className="mt-10">{stepper}</div>

        {/* Searched stay chip */}
        <div className="mb-8 flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm shadow-sm">
            <CalendarDays className="h-4 w-4 text-gold" />
            <span className="font-semibold">
              {search && `${formatDate(new Date(search.checkIn), lang)} → ${formatDate(new Date(search.checkOut), lang)}`}
            </span>
            <span className="text-muted-foreground">
              · {availQ.data?.nightsCount ?? "—"} {t.rooms.nights} · {search?.guests ?? guestsNum} {t.rooms.guests}
            </span>
          </div>
          <Button variant="outline" size="sm" className="rounded-full" onClick={() => setStep("dates")}>
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> {t.booking.changeDates}
          </Button>
        </div>

        {availQ.isFetching && !availQ.data ? (
          <div className="flex flex-col items-center gap-3 py-20 text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin text-gold" />
            <span className="text-sm">{t.common.loading}</span>
          </div>
        ) : availQ.isError ? (
          <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">{t.booking.searchFailed}</p>
            <Button className="mt-4 rounded-full" onClick={() => availQ.refetch()}>
              <RotateCcw className="mr-2 h-4 w-4" /> {t.booking.retry}
            </Button>
          </div>
        ) : selectable.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-md rounded-2xl border border-border bg-card p-10 text-center"
          >
            <BedDouble className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="mt-4 text-sm text-muted-foreground">{t.booking.noneAvailable}</p>
            <Button className="mt-5 rounded-full" onClick={() => setStep("dates")}>
              <RotateCcw className="mr-2 h-4 w-4" /> {t.booking.changeDates}
            </Button>
          </motion.div>
        ) : (
          <>
            <h2 className="font-heading mb-5 text-center text-xl font-semibold">
              <span className="text-gold">{selectable.length}</span> {t.booking.roomsAvailable}
            </h2>
            <div className="grid gap-5 lg:grid-cols-2">
              {selectable.map((r, i) => (
                <Reveal key={r.slug} delay={i % 2}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    className={cn(
                      "group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-xl sm:flex-row",
                      r.slug === initialRoomSlug ? "border-gold gold-ring" : "border-border"
                    )}
                  >
                    {r.slug === initialRoomSlug && (
                      <span className="absolute left-3 top-3 z-10 rounded-full bg-gold px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[oklch(0.2_0.04_220)] shadow">
                        {t.booking.yourPick}
                      </span>
                    )}
                    <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden sm:aspect-auto sm:w-48">
                      <img
                        src={r.image ?? "/images/hero-pano.png"}
                        alt={loc(r.nameEn, r.nameMs)}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-heading truncate text-lg font-bold">{loc(r.nameEn, r.nameMs)}</h3>
                          <p className="truncate text-xs text-muted-foreground">{loc(r.taglineEn, r.taglineMs)}</p>
                        </div>
                        {r.rating.avg != null && (
                          <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-bold">
                            ★ {r.rating.avg.toFixed(1)}
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-gold" /> {r.maxGuests} {t.rooms.guests}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <BedDouble className="h-3.5 w-3.5 text-gold" /> {r.bedrooms} {lang === "ms" ? "bilik" : "bedroom"}
                        </span>
                      </div>
                      {/* pricing rule chips */}
                      {r.quote && r.quote.summary.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {r.quote.summary.slice(0, 2).map((s) => (
                            <span
                              key={s.name}
                              className={cn(
                                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
                                s.kind === "DISCOUNT"
                                  ? "bg-green-600/10 text-green-700 dark:text-green-400"
                                  : "bg-orange-600/10 text-orange-700 dark:text-orange-400"
                              )}
                            >
                              {s.kind === "DISCOUNT" ? <TrendingDown className="h-3 w-3" /> : <TrendingUp className="h-3 w-3" />}
                              {s.name}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                        <div>
                          {r.quote && (
                            <div className="font-heading text-xl font-bold text-gold">
                              {formatMoney(r.quote.total, r.quote.currency)}
                            </div>
                          )}
                          {r.quote && (
                            <div className="text-[11px] text-muted-foreground">
                              {r.quote.nightsCount} {t.rooms.nights} · {t.rooms.quoteAvg} {formatMoney(r.quote.avgNightly, r.quote.currency)}
                            </div>
                          )}
                        </div>
                        <Button
                          size="sm"
                          className="rounded-full bg-gold font-semibold text-[oklch(0.2_0.04_220)] hover:bg-gold/90"
                          onClick={() => {
                            setRoomSlug(r.slug);
                            setStep("details");
                          }}
                        >
                          {t.booking.selectRoom} <ArrowRight className="ml-1 h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                </Reveal>
              ))}
            </div>

            {unavailableRooms.length > 0 && (
              <div className="mt-10">
                <div className="leaf-divider" />
                <h3 className="mt-6 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  {t.booking.unavailableTitle}
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {unavailableRooms.map((r) => (
                    <span
                      key={r.slug}
                      className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1.5 text-xs text-muted-foreground"
                    >
                      {loc(r.nameEn, r.nameMs)}
                      <span className="font-medium text-muted-foreground/70">
                        {r.available
                          ? `${r.maxGuests} ${t.rooms.guests} ${t.booking.capacityMax}`
                          : t.booking.notAvailable}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  /* ---------- Step 3: guest details ---------- */
  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-32 md:px-6">
      {stepper}
      <AnimatePresence mode="wait">
        <motion.div
          key="details"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          className="grid gap-8 lg:grid-cols-2"
        >
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="font-heading text-lg font-semibold">{t.booking.steps.details}</h3>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium" htmlFor="bk-name">{t.booking.fullName}</label>
                <Input id="bk-name" className="rounded-xl" value={nameValue} onChange={(e) => setName(e.target.value)} placeholder="Aisyah Rahman" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium" htmlFor="bk-email">{t.booking.email}</label>
                <Input id="bk-email" type="email" className="rounded-xl" value={emailValue} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium" htmlFor="bk-phone">{t.booking.phone}</label>
                <Input id="bk-phone" type="tel" className="rounded-xl" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+60 12-345 6789" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium" htmlFor="bk-notes">{t.booking.notes}</label>
                <Textarea id="bk-notes" className="rounded-xl" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t.booking.notesPlaceholder} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="font-heading text-lg font-semibold">{t.booking.summary}</h3>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t.booking.stay}</span>
                <span className="font-semibold">{selected ? loc(selected.nameEn, selected.nameMs) : "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t.booking.checkIn}</span>
                <span className="font-semibold">{search ? formatDate(new Date(search.checkIn), lang) : ""}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t.booking.checkOut}</span>
                <span className="font-semibold">{search ? formatDate(new Date(search.checkOut), lang) : ""}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t.booking.guestsTotal}</span>
                <span className="font-semibold">{search?.guests ?? guestsNum}</span>
              </div>
              {selected?.quote && selected.quote.summary.length > 0 && (
                <>
                  <div className="leaf-divider" />
                  {selected.quote.summary.map((s) => (
                    <div key={s.name} className="flex justify-between text-xs">
                      <span className={cn("inline-flex items-center gap-1.5", s.kind === "DISCOUNT" ? "text-green-600 dark:text-green-400" : "text-orange-600 dark:text-orange-400")}>
                        {s.kind === "DISCOUNT" ? <TrendingDown className="h-3 w-3" /> : <TrendingUp className="h-3 w-3" />}
                        {s.name}
                        <span className="text-muted-foreground">×{s.nightsAffected}</span>
                      </span>
                      <span>{s.totalAmount > 0 ? "+" : "−"}{formatMoney(Math.abs(s.totalAmount), selected.quote!.currency)}</span>
                    </div>
                  ))}
                </>
              )}
              <div className="leaf-divider" />
              <div className="flex justify-between text-lg font-bold">
                <span>{t.rooms.quoteTotal}</span>
                <span>{selected?.quote ? formatMoney(selected.quote.total, selected.quote.currency) : "—"}</span>
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <Button variant="outline" className="rounded-full" onClick={() => setStep("rooms")}>
                <ArrowLeft className="mr-1 h-4 w-4" /> {t.booking.back}
              </Button>
              <Button
                className="flex-1 rounded-full bg-gold font-semibold text-[oklch(0.2_0.04_220)] hover:bg-gold/90"
                disabled={bookMutation.isPending || !nameValue.trim() || !emailValue.trim()}
                onClick={() => bookMutation.mutate()}
              >
                <CheckCircle2 className="mr-2 h-5 w-5" />
                {bookMutation.isPending ? t.common.loading : t.booking.confirm}
              </Button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

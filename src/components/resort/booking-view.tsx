"use client";

import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { useI18n, formatMoney, formatDate } from "@/lib/i18n";
import { useApp } from "@/store/app-store";
import type { RoomData, QuoteData } from "@/lib/client-types";
import { Reveal, StarRating } from "./motion-primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, CalendarDays, Users, TrendingDown, TrendingUp, PartyPopper, Mail, ArrowLeft, ArrowRight } from "lucide-react";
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

  const [roomSlug, setRoomSlug] = useState<string | null>(initialRoomSlug);
  const [checkIn, setCheckIn] = useState<Date | undefined>(
    bookingPrefill?.checkIn ? new Date(bookingPrefill.checkIn) : undefined
  );
  const [checkOut, setCheckOut] = useState<Date | undefined>(
    bookingPrefill?.checkOut ? new Date(bookingPrefill.checkOut) : undefined
  );
  const [guests, setGuests] = useState(bookingPrefill?.guests ? String(bookingPrefill.guests) : "2");
  const [step, setStep] = useState<"dates" | "details" | "done">("dates");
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

  const quoteQ = useQuery<{ quote: QuoteData }>({
    queryKey: ["bquote", roomSlug, checkIn ? iso(checkIn) : "", checkOut ? iso(checkOut) : ""],
    queryFn: async () => {
      const res = await fetch("/api/pricing/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomSlug, checkIn: iso(checkIn!), checkOut: iso(checkOut!) }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Quote failed");
      return res.json();
    },
    enabled: Boolean(roomSlug && checkIn && checkOut && checkOut > checkIn),
  });

  const bookMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomSlug,
          checkIn: iso(checkIn!),
          checkOut: iso(checkOut!),
          guests: Number(guests),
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
      if (!data.email.ok) toast.warning(t.booking.emailFailed);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const validDates = checkIn && checkOut && checkOut > checkIn;
  const quote = quoteQ.data?.quote;

  /* ---------- Step 0: pick a room ---------- */
  if (!roomSlug) {
    return (
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-32 md:px-6">
        <Reveal>
          <h1 className="font-heading text-center text-4xl font-bold">{t.booking.title}</h1>
          <p className="mt-2 text-center text-muted-foreground">{t.rooms.subtitle}</p>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {(roomsQ.data?.rooms ?? []).map((r, i) => (
            <Reveal key={r.slug} delay={i % 3}>
              <button
                onClick={() => setRoomSlug(r.slug)}
                className="group w-full overflow-hidden rounded-2xl border border-border bg-card text-left shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  <img src={r.images[0]} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-3 left-4 text-white">
                    <div className="font-heading text-xl font-bold">{loc(r.nameEn, r.nameMs)}</div>
                    <div className="text-xs opacity-85">{formatMoney(r.basePrice, r.currency)} {t.rooms.perNight}</div>
                  </div>
                  {r.rating.avg != null && (
                    <div className="absolute right-3 top-3 rounded-full bg-black/50 px-2 py-0.5 text-xs font-bold text-white backdrop-blur">
                      ★ {r.rating.avg.toFixed(1)}
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between p-4 text-sm">
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <Users className="h-4 w-4 text-gold" /> {r.maxGuests} {t.rooms.guests}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-gold">
                    {t.rooms.bookNow} <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    );
  }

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
              <div className="flex justify-between"><span className="text-muted-foreground">{t.booking.stay}</span><span className="font-semibold">{room ? loc(room.nameEn, room.nameMs) : roomSlug}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">{t.booking.checkIn}</span><span className="font-semibold">{checkIn ? formatDate(checkIn, lang) : ""} · 14:00</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">{t.booking.checkOut}</span><span className="font-semibold">{checkOut ? formatDate(checkOut, lang) : ""} · 12:00</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">{t.booking.guestsTotal}</span><span className="font-semibold">{guests}</span></div>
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
            <Button variant="outline" className="rounded-full" onClick={() => { setResult(null); setStep("dates"); }}>
              {t.booking.bookAnother}
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  /* ---------- Steps: dates → details ---------- */
  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-32 md:px-6">
      {/* Stepper */}
      <div className="mb-10 flex items-center justify-center gap-2">
        {(["dates", "details"] as const).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors",
                step === s || (step === "details" && s === "dates") ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              )}
            >
              {i + 1}
            </div>
            <span className={cn("text-sm font-medium", step === s ? "" : "text-muted-foreground")}>
              {s === "dates" ? t.booking.steps.dates : t.booking.steps.details}
            </span>
            {i === 0 && <div className="mx-2 h-px w-10 bg-border" />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === "dates" ? (
          <motion.div key="dates" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="grid gap-8 lg:grid-cols-2">
            {/* Room card + dates form */}
            <div className="space-y-5">
              {room && (
                <div className="flex gap-4 rounded-2xl border border-border bg-card p-4">
                  <img src={room.images[0]} alt="" className="h-24 w-32 rounded-xl object-cover" />
                  <div>
                    <h2 className="font-heading text-xl font-semibold">{loc(room.nameEn, room.nameMs)}</h2>
                    <StarRating rating={room.rating.avg ?? 0} size={13} />
                    <div className="mt-1 text-sm text-muted-foreground">
                      {formatMoney(room.basePrice, room.currency)} {t.rooms.perNight} · {room.maxGuests} {t.rooms.guests}
                    </div>
                    <button onClick={() => setRoomSlug(null)} className="mt-1 text-xs text-gold hover:underline">
                      {lang === "ms" ? "Tukar penginapan" : "Change stay"}
                    </button>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-border bg-card p-5">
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
                      {Array.from({ length: room?.maxGuests ?? 6 }).map((_, i) => (
                        <SelectItem key={i + 1} value={String(i + 1)}>
                          {i + 1} {i === 0 ? t.rooms.guest.replace(/s$/, "") : t.rooms.guests}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Quote preview */}
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-heading text-lg font-semibold">{t.booking.summary}</h3>
              {validDates && quote ? (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t.booking.stay}</span>
                    <span className="font-semibold">{quote.nightsCount} {t.rooms.nights}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t.rooms.quoteBase}</span>
                    <span>{formatMoney(quote.subtotal, quote.currency)}</span>
                  </div>
                  {quote.summary.map((s) => (
                    <div key={s.name} className="flex justify-between text-sm">
                      <span className={cn("inline-flex items-center gap-1.5", s.kind === "DISCOUNT" ? "text-green-600 dark:text-green-400" : "text-orange-600 dark:text-orange-400")}>
                        {s.kind === "DISCOUNT" ? <TrendingDown className="h-3.5 w-3.5" /> : <TrendingUp className="h-3.5 w-3.5" />}
                        {s.name}
                        <span className="text-xs text-muted-foreground">×{s.nightsAffected}</span>
                      </span>
                      <span>{s.totalAmount > 0 ? "+" : "−"}{formatMoney(Math.abs(s.totalAmount), quote.currency)}</span>
                    </div>
                  ))}
                  <div className="leaf-divider" />
                  <div className="flex justify-between text-lg font-bold">
                    <span>{t.rooms.quoteTotal}</span>
                    <span>{formatMoney(quote.total, quote.currency)}</span>
                  </div>
                  <div className="text-right text-xs text-muted-foreground">{t.rooms.quoteAvg}: {formatMoney(quote.avgNightly, quote.currency)}</div>
                </motion.div>
              ) : (
                <p className="mt-6 text-sm text-muted-foreground">{t.rooms.selectDates}</p>
              )}
              <Button
                size="lg"
                className="mt-6 w-full rounded-full"
                disabled={!validDates || quoteQ.isFetching}
                onClick={() => setStep("details")}
              >
                {t.booking.continue} <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="details" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="grid gap-8 lg:grid-cols-2">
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
                <div className="flex justify-between"><span className="text-muted-foreground">{t.booking.stay}</span><span className="font-semibold">{room ? loc(room.nameEn, room.nameMs) : ""}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">{t.booking.checkIn}</span><span className="font-semibold">{checkIn ? formatDate(checkIn, lang) : ""}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">{t.booking.checkOut}</span><span className="font-semibold">{checkOut ? formatDate(checkOut, lang) : ""}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">{t.booking.guestsTotal}</span><span className="font-semibold">{guests}</span></div>
                <div className="leaf-divider" />
                <div className="flex justify-between text-lg font-bold">
                  <span>{t.rooms.quoteTotal}</span>
                  <span>{quote ? formatMoney(quote.total, quote.currency) : "—"}</span>
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                <Button variant="outline" className="rounded-full" onClick={() => setStep("dates")}>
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
        )}
      </AnimatePresence>
    </div>
  );
}

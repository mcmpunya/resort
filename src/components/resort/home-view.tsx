"use client";

import { useQuery } from "@tanstack/react-query";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useI18n, formatMoney } from "@/lib/i18n";
import { useApp } from "@/store/app-store";
import type { RoomData, ReviewData } from "@/lib/client-types";
import { RoomCard } from "./room-card";
import { AnimatedCounter, Reveal, SectionHeading, StarRating, FloatingBubbles } from "./motion-primitives";
import { Panorama360 } from "./panorama-360";
import { Button } from "@/components/ui/button";
import { CalendarDays, ChevronDown, Shell, Sun, Users, Waves, Quote, Rotate3d, Flower2, Turtle } from "lucide-react";

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};
const word = {
  hidden: { opacity: 0, y: 42, rotateX: -35 },
  show: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] as const } },
};

export function HomeView() {
  const { t, lang } = useI18n();
  const { navigate } = useApp();
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "28%"]);
  const fgY = useTransform(scrollYProgress, [0, 1], ["0%", "60%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const roomsQ = useQuery<{ rooms: RoomData[] }>({
    queryKey: ["rooms"],
    queryFn: async () => (await fetch("/api/rooms")).json(),
  });
  const reviewsQ = useQuery<{ reviews: ReviewData[] }>({
    queryKey: ["reviews"],
    queryFn: async () => (await fetch("/api/reviews")).json(),
  });

  const rooms = roomsQ.data?.rooms ?? [];
  const featured = rooms.filter((r) => r.featured).slice(0, 3);
  const topReviews = (reviewsQ.data?.reviews ?? []).slice(0, 6);

  return (
    <div>
      {/* ================= HERO ================= */}
      <section ref={heroRef} className="relative flex min-h-[100svh] items-center justify-center overflow-hidden">
        <motion.div style={{ y: bgY }} className="absolute inset-0 scale-110">
          <img
            src="/images/hero-pano.png"
            alt="Ombak Serene beachfront resort on Pantai Penarik at golden hour"
            className="animate-ken-burns h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/70" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(0,0,0,0.5)_100%)]" />
        </motion.div>
        <FloatingBubbles count={7} />

        <motion.div style={{ y: fgY, opacity: fade }} className="relative z-10 px-4 text-center text-white">
          <motion.div variants={stagger} initial="hidden" animate="show" className="mx-auto max-w-5xl">
            <motion.p variants={word} className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.3em] backdrop-blur-md">
              <Shell className="h-3.5 w-3.5 text-gold" />
              {t.hero.eyebrow}
            </motion.p>
            <motion.h1 variants={word} className="font-heading text-5xl font-bold leading-[1.05] md:text-7xl lg:text-8xl">
              {t.hero.titleA}{" "}
              <em className="text-gradient-gold not-italic md:italic">{t.hero.titleEm}</em>{" "}
              {t.hero.titleB}
            </motion.h1>
            <motion.p variants={word} className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/85 md:text-xl">
              {t.hero.subtitle}
            </motion.p>
            <motion.div variants={word} className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Button size="lg" className="rounded-full bg-gold px-8 text-base font-semibold text-[oklch(0.2_0.04_220)] shadow-2xl shadow-gold/30 transition-transform hover:scale-105" onClick={() => navigate("rooms")}>
                {t.hero.ctaExplore}
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-white/40 bg-white/10 px-8 text-base text-white backdrop-blur-md hover:bg-white/20 hover:text-white" onClick={() => navigate("book")}>
                <CalendarDays className="mr-2 h-5 w-5" /> {t.hero.ctaBook}
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.dl variants={word} className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-6 md:grid-cols-4">
              {[
                { value: 10, suffix: "+", label: t.hero.statYears },
                { value: 5, suffix: "", label: t.hero.statRooms },
                { value: 4.9, suffix: "★", label: t.hero.statRating, decimals: 1 },
                { value: 12400, suffix: "+", label: t.hero.statGuests },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-heading text-3xl font-bold text-gold md:text-4xl">
                    <AnimatedCounter value={s.value} suffix={s.suffix} decimals={s.decimals ?? 0} />
                  </dd>
                  <dd className="mt-1 text-[11px] uppercase tracking-[0.18em] text-white/70">{s.label}</dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>
        </motion.div>

        <motion.div style={{ opacity: fade }} className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-white/80">
          <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 1.8, repeat: Infinity }} className="flex flex-col items-center gap-1 text-[10px] uppercase tracking-[0.3em]">
            {t.hero.scroll}
            <ChevronDown className="h-4 w-4" />
          </motion.div>
        </motion.div>
      </section>

      {/* ================= FEATURED ================= */}
      <section className="mx-auto max-w-7xl px-4 py-24 md:px-6">
        <SectionHeading eyebrow={t.home.featuredEyebrow} title={t.home.featuredTitle} sub={t.home.featuredSub} />
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((r, i) => (
            <RoomCard key={r.slug} room={r} index={i} />
          ))}
          {roomsQ.isLoading &&
            [1, 2, 3].map((i) => <div key={i} className="h-96 animate-pulse rounded-2xl bg-muted" />)}
        </div>
        <Reveal className="mt-10 text-center">
          <Button variant="outline" size="lg" className="rounded-full px-8" onClick={() => navigate("rooms")}>
            {t.home.viewAll}
          </Button>
        </Reveal>
      </section>

      {/* ================= AMENITIES ================= */}
      <section className="relative overflow-hidden bg-[oklch(0.3_0.05_220)] py-24 text-[oklch(0.93_0.02_95)] dark:bg-[oklch(0.2_0.03_225)]">
        <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: "radial-gradient(circle at 20% 30%, #e8c47a 0%, transparent 40%), radial-gradient(circle at 80% 70%, #e8c47a 0%, transparent 40%)" }} />
        <div className="relative mx-auto max-w-7xl px-4 md:px-6">
          <SectionHeading eyebrow={t.home.amenitiesEyebrow} title={t.home.amenitiesTitle} sub={t.home.amenitiesSub} />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {[
              { img: "/images/amenity-pool.png", icon: <Waves className="h-5 w-5" />, title: t.home.amenityPoolT, desc: t.home.amenityPoolD },
              { img: "/images/amenity-spa.png", icon: <Flower2 className="h-5 w-5" />, title: t.home.amenitySpaT, desc: t.home.amenitySpaD },
              { img: "/images/amenity-dining.png", icon: <Sun className="h-5 w-5" />, title: t.home.amenityDiningT, desc: t.home.amenityDiningD },
            ].map((a, i) => (
              <Reveal key={a.title} delay={i}>
                <motion.div whileHover={{ y: -8 }} className="group relative overflow-hidden rounded-2xl">
                  <img src={a.img} alt={a.title} loading="lazy" className="aspect-[3/4] w-full object-cover transition-transform duration-[1400ms] group-hover:scale-108 md:aspect-[4/5]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                    <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-gold text-[oklch(0.2_0.04_220)]">
                      {a.icon}
                    </div>
                    <h3 className="font-heading text-xl font-semibold">{a.title}</h3>
                    <p className="mt-1.5 text-sm text-white/80">{a.desc}</p>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= STORY ================= */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-24 md:px-6 lg:grid-cols-2">
        <div className="relative">
          <Reveal>
            <img src="/images/story-exterior.png" alt="Wooden chalets on Pantai Penarik" loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover shadow-2xl" />
          </Reveal>
          <Reveal delay={2} className="absolute -bottom-10 -right-4 hidden w-52 md:block lg:-right-10">
            <img src="/images/story-river.png" alt="Green turtle returning to the sea at dawn" loading="lazy" className="aspect-square w-full rounded-2xl border-8 border-background object-cover shadow-xl" />
          </Reveal>
          <div className="absolute -left-6 -top-6 -z-10 h-40 w-40 rounded-full bg-gold/20 blur-3xl" />
        </div>
        <div>
          <SectionHeading eyebrow={t.home.storyEyebrow} title={t.home.storyTitle} align="left" />
          <Reveal delay={1}>
            <p className="mt-6 leading-relaxed text-muted-foreground">{t.home.storyP1}</p>
            <p className="mt-4 leading-relaxed text-muted-foreground">{t.home.storyP2}</p>
          </Reveal>
          <Reveal delay={2}>
            <div className="mt-8 grid grid-cols-3 gap-4">
              {[
                { icon: <Turtle className="h-5 w-5" />, value: 12400, suffix: "+", label: t.home.storyStat1 },
                { icon: <Sun className="h-5 w-5" />, value: 100, suffix: "%", label: t.home.storyStat2 },
                { icon: <Users className="h-5 w-5" />, value: 34, suffix: "", label: t.home.storyStat3 },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-border bg-card p-4 text-center">
                  <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-gold/15 text-gold">{s.icon}</div>
                  <div className="font-heading text-2xl font-bold text-primary dark:text-gold">
                    <AnimatedCounter value={s.value} suffix={s.suffix} />
                  </div>
                  <div className="mt-1 text-[11px] leading-tight text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================= 360 TOURS ================= */}
      <section className="mx-auto max-w-7xl px-4 pb-24 md:px-6">
        <SectionHeading eyebrow={t.home.toursEyebrow} title={t.home.toursTitle} sub={t.home.toursSub} />
        <Reveal className="mt-12">
          <div className="relative">
            <Panorama360
              src="/images/hero-pano.png"
              alt="360° view of the resort grounds and beach"
              hint={t.rooms.panoramaHint}
              autoRotateLabel={t.rooms.panoramaAuto}
              fullscreenLabel={t.rooms.panoramaFullscreen}
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/15 text-gold">
                  <Rotate3d className="h-5 w-5" />
                </span>
                <div>
                  <div className="font-semibold">{lang === "ms" ? "Kawasan Resor — Pandangan Luar 360°" : "The Resort Grounds — Exterior 360° Tour"}</div>
                  <div className="text-xs text-muted-foreground">{t.home.toursSub}</div>
                </div>
              </div>
              <Button className="rounded-full" onClick={() => navigate("rooms")}>
                {t.home.toursCta}
              </Button>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ================= REVIEWS ================= */}
      <section className="bg-muted/60 py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <SectionHeading eyebrow={t.home.reviewsEyebrow} title={t.home.reviewsTitle} />
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {reviewsQ.isLoading &&
              [1, 2, 3].map((i) => <div key={i} className="h-52 animate-pulse rounded-2xl bg-card" />)}
            {topReviews.map((r, i) => (
              <Reveal key={r.id} delay={i % 3}>
                <motion.blockquote
                  whileHover={{ y: -4, rotate: i % 2 === 0 ? -0.5 : 0.5 }}
                  className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm"
                >
                  <Quote className="h-6 w-6 text-gold/50" />
                  <div className="mt-3"><StarRating rating={r.rating} size={14} /></div>
                  <p className="font-heading mt-3 text-lg font-semibold leading-snug">{r.title}</p>
                  <p className="mt-2 line-clamp-4 flex-1 text-sm text-muted-foreground">{r.comment}</p>
                  <footer className="mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-xs">
                    <span className="font-semibold">{r.authorName}</span>
                    {r.room && (
                      <span className="text-muted-foreground">{formatDateShort(r.createdAt, lang)}</span>
                    )}
                  </footer>
                </motion.blockquote>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CTA BAND ================= */}
      <section className="relative overflow-hidden py-24">
        <img src="/images/story-river.png" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[oklch(0.2_0.04_220)]/75" />
        <Reveal className="relative z-10 mx-auto max-w-3xl px-4 text-center text-white">
          <h2 className="font-heading text-4xl font-bold md:text-5xl">{t.home.ctaBandTitle}</h2>
          <p className="mx-auto mt-4 max-w-xl text-white/85">{t.home.ctaBandSub}</p>
          <Button size="lg" className="mt-8 rounded-full bg-gold px-10 text-base font-semibold text-[oklch(0.2_0.04_220)] shadow-2xl shadow-gold/40 hover:scale-105" onClick={() => navigate("book")}>
            <CalendarDays className="mr-2 h-5 w-5" />
            {t.home.ctaBandBtn}
          </Button>
        </Reveal>
      </section>
    </div>
  );
}

function formatDateShort(iso: string, lang: "en" | "ms") {
  return new Date(iso).toLocaleDateString(lang === "ms" ? "ms-MY" : "en-MY", { day: "numeric", month: "short", year: "numeric" });
}

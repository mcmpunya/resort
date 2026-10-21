"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { signIn, signOut } from "next-auth/react";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n, formatDate, formatMoney } from "@/lib/i18n";
import { useApp } from "@/store/app-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "./motion-primitives";
import { Crown, Github, Globe, LogOut, Mail, User, KeyRound, CalendarDays, MessageSquareQuote, ArrowRight } from "lucide-react";
import { toast } from "sonner";

type ProvidersMap = Record<string, { id: string; name: string }>;

function OAuthButtons() {
  const { t } = useI18n();
  const { data: providers } = useQuery<{ [k: string]: { name: string } }>({
    queryKey: ["oauth-providers"],
    queryFn: async () => (await fetch("/api/auth/providers")).json(),
    staleTime: 5 * 60_000,
  });

  const github = Boolean(providers?.github);
  const google = Boolean(providers?.google);
  const none = !github && !google;

  return (
    <div className="space-y-2.5">
      <div className="relative my-4 text-center">
        <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
        <span className="relative bg-card px-3 text-xs text-muted-foreground">{t.auth.or}</span>
      </div>
      {none ? (
        <p className="rounded-xl border border-dashed border-border bg-muted/50 p-3 text-center text-xs text-muted-foreground">
          <Globe className="mr-1 inline h-3.5 w-3.5" />
          {t.auth.oauthUnavailable}
        </p>
      ) : (
        <div className={github && google ? "grid grid-cols-2 gap-2.5" : "grid"}>
          {github && (
            <Button variant="outline" className="rounded-xl" onClick={() => signIn("github", { callbackUrl: "/" })}>
              <Github className="mr-2 h-4 w-4" /> {t.auth.github}
            </Button>
          )}
          {google && (
            <Button variant="outline" className="rounded-xl" onClick={() => signIn("google", { callbackUrl: "/" })}>
              <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12 5.04c1.7 0 3.22.59 4.42 1.73l3.29-3.29C17.73 1.64 15.11.6 12 .6 7.39.6 3.42 3.24 1.5 7.1l3.84 2.98C6.26 7.14 8.87 5.04 12 5.04z" />
                <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.46c-.28 1.5-1.13 2.77-2.4 3.62l3.72 2.89c2.17-2.01 3.72-4.97 3.72-8.7z" />
                <path fill="#FBBC05" d="M5.35 14.32a6.9 6.9 0 0 1 0-4.42L1.5 6.92a11.46 11.46 0 0 0 0 10.38l3.85-2.98z" />
                <path fill="#34A853" d="M12 23.6c3.11 0 5.73-1.03 7.64-2.79l-3.72-2.89c-1.03.7-2.36 1.11-3.92 1.11-3.13 0-5.74-2.1-6.66-4.96l-3.84 2.98C3.42 20.96 7.39 23.6 12 23.6z" />
              </svg>
              {t.auth.google}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function AuthPanel() {
  const { t } = useI18n();
  const { navigate } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  const doSignIn = async () => {
    setBusy(true);
    const res = await signIn("credentials", { email, password, redirect: false });
    setBusy(false);
    if (res?.error) {
      toast.error(res.error === "CredentialsSignin" ? "Invalid email or password / Emel atau kata laluan salah" : res.error);
    } else {
      toast.success(`${t.auth.welcome} 🌿`);
      navigate("home");
    }
  };

  const doSignUp = async () => {
    setBusy(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    setBusy(false);
    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error ?? "Registration failed");
      return;
    }
    await doSignIn();
  };

  const applyDemo = (kind: "guest" | "admin") => {
    if (kind === "guest") {
      setEmail("demo@ombakserene.my");
      setPassword("demo1234");
    } else {
      setEmail("admin@ombakserene.my");
      setPassword("admin1234");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-md rounded-3xl border border-border bg-card p-8 shadow-2xl shadow-primary/10"
    >
      <Tabs defaultValue="signin">
        <TabsList className="mb-6 grid w-full grid-cols-2 rounded-full">
          <TabsTrigger value="signin" className="rounded-full">{t.auth.signIn}</TabsTrigger>
          <TabsTrigger value="signup" className="rounded-full">{t.auth.signUp}</TabsTrigger>
        </TabsList>

        <TabsContent value="signin" className="space-y-4">
          <div>
            <h1 className="font-heading text-2xl font-bold">{t.auth.welcome}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{t.auth.welcomeSub}</p>
          </div>
          <Input type="email" placeholder={t.booking.email} className="rounded-xl" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input type="password" placeholder={t.auth.password} className="rounded-xl" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && doSignIn()} />
          <Button className="w-full rounded-full" disabled={busy || !email || !password} onClick={doSignIn}>
            <KeyRound className="mr-2 h-4 w-4" /> {busy ? t.common.loading : t.auth.signIn}
          </Button>
          <OAuthButtons />
          {/* Demo credentials */}
          <div className="rounded-2xl border border-gold/30 bg-gold/5 p-4">
            <div className="mb-2 text-xs font-bold uppercase tracking-widest text-gold">🌿 {t.auth.demoTitle}</div>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => applyDemo("guest")} className="rounded-xl border border-border bg-card p-2.5 text-left text-xs transition hover:border-gold">
                <div className="font-bold">{t.auth.demoGuest}</div>
                <div className="text-muted-foreground">demo@ombakserene.my</div>
                <div className="text-muted-foreground">demo1234</div>
              </button>
              <button onClick={() => applyDemo("admin")} className="rounded-xl border border-border bg-card p-2.5 text-left text-xs transition hover:border-gold">
                <div className="flex items-center gap-1 font-bold"><Crown className="h-3 w-3 text-gold" /> {t.auth.demoAdmin}</div>
                <div className="text-muted-foreground">admin@ombakserene.my</div>
                <div className="text-muted-foreground">admin1234</div>
              </button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="signup" className="space-y-4">
          <div>
            <h1 className="font-heading text-2xl font-bold">{t.auth.createAccount}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{t.auth.createSub}</p>
          </div>
          <Input placeholder={t.auth.name} className="rounded-xl" value={name} onChange={(e) => setName(e.target.value)} />
          <Input type="email" placeholder={t.booking.email} className="rounded-xl" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Input type="password" placeholder={t.auth.password} className="rounded-xl" value={password} onChange={(e) => setPassword(e.target.value)} />
          <p className="text-xs text-muted-foreground">{t.auth.passwordHint}</p>
          <Button className="w-full rounded-full" disabled={busy || !name || !email || password.length < 6} onClick={doSignUp}>
            <User className="mr-2 h-4 w-4" /> {busy ? t.common.loading : t.auth.signUp}
          </Button>
          <OAuthButtons />
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}

interface MyBooking {
  id: string;
  reference: string;
  status: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  total: number;
  currency: string;
  room: { nameEn: string; nameMs: string; slug: string };
}

function ProfilePanel() {
  const { t, lang, loc } = useI18n();
  const { data: session } = useSession();
  const { navigate } = useApp();
  const isAdmin = (session?.user as any)?.role === "ADMIN";

  const bookingsQ = useQuery<{ bookings: MyBooking[] }>({
    queryKey: ["bookings"],
    queryFn: async () => (await fetch("/api/bookings")).json(),
  });

  const reviewsQ = useQuery<{ reviews: { id: string; rating: number; title: string; comment: string; createdAt: string; room?: { nameEn: string; nameMs: string } }[] }>({
    queryKey: ["my-reviews", session?.user?.email],
    queryFn: async () => (await fetch("/api/reviews")).json(),
  });
  const myReviews = (reviewsQ.data?.reviews ?? []).filter((r) => r.room).slice(0, 10);

  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-3xl space-y-6">
      {/* Profile card */}
      <div className="flex flex-wrap items-center gap-5 rounded-3xl border border-border bg-card p-6 sm:p-8">
        <div className="flex min-w-0 flex-1 items-center gap-5">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
            {(session?.user?.name ?? "U").slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-heading truncate text-2xl font-bold">{session?.user?.name}</h1>
              <Badge className={isAdmin ? "border-0 bg-gold text-[oklch(0.2_0.04_220)]" : ""}>
                <Crown className="mr-1 h-3 w-3" /> {isAdmin ? t.auth.roleAdmin : t.auth.roleGuest}
              </Badge>
            </div>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
              <Mail className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{session?.user?.email}</span>
            </p>
            {session?.user && (
              <p className="text-xs text-muted-foreground">{t.auth.memberSince} {formatDate((session.user as any).createdAt ?? new Date(), lang)}</p>
            )}
          </div>
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
          {isAdmin && (
            <Button className="flex-1 rounded-full sm:flex-none" onClick={() => navigate("admin")}>
              <Crown className="mr-2 h-4 w-4 text-gold" /> {t.auth.adminPanel}
            </Button>
          )}
          <Button variant="outline" className="flex-1 rounded-full sm:flex-none" onClick={() => signOut({ callbackUrl: "/" })}>
            <LogOut className="mr-2 h-4 w-4" /> {t.nav.signOut}
          </Button>
        </div>
      </div>

      {/* Bookings */}
      <div className="rounded-3xl border border-border bg-card p-6">
        <h2 className="font-heading mb-4 flex items-center gap-2 text-xl font-semibold">
          <CalendarDays className="h-5 w-5 text-gold" /> {t.auth.myBookings}
        </h2>
        {bookingsQ.isLoading ? (
          <div className="h-20 animate-pulse rounded-2xl bg-muted" />
        ) : (bookingsQ.data?.bookings ?? []).length === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border p-5">
            <p className="text-sm text-muted-foreground">{t.auth.noBookings}</p>
            <Button variant="outline" className="rounded-full" onClick={() => navigate("book")}>
              {t.nav.book} <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {(bookingsQ.data?.bookings ?? []).map((b) => (
              <motion.div key={b.id} whileHover={{ x: 4 }} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border p-4">
                <div>
                  <div className="font-semibold">{loc(b.room.nameEn, b.room.nameMs)}</div>
                  <div className="text-xs text-muted-foreground">
                    {formatDate(b.checkIn, lang)} → {formatDate(b.checkOut, lang)} · {b.nights} {t.rooms.nights} · {b.guests} {t.rooms.guests}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={b.status === "CANCELLED" ? "destructive" : "secondary"}>{b.status}</Badge>
                  <div className="text-right">
                    <div className="font-bold">{formatMoney(b.total, b.currency)}</div>
                    <div className="font-mono text-[10px] text-muted-foreground">{b.reference}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Reviews */}
      <div className="rounded-3xl border border-border bg-card p-6">
        <h2 className="font-heading mb-4 flex items-center gap-2 text-xl font-semibold">
          <MessageSquareQuote className="h-5 w-5 text-gold" /> {t.auth.myReviews}
        </h2>
        {myReviews.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-5 text-sm text-muted-foreground">{t.auth.noReviews}</p>
        ) : (
          <div className="space-y-3">
            {myReviews.map((r) => (
              <div key={r.id} className="rounded-2xl border border-border p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{r.room ? loc(r.room.nameEn, r.room.nameMs) : ""}</span>
                  <StarRating rating={r.rating} size={12} />
                </div>
                <div className="font-heading mt-1.5 font-semibold">{r.title}</div>
                <p className="text-sm text-muted-foreground">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function AccountView() {
  const { data: session, status } = useSession();
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-32 md:px-6">
      <AnimatePresence mode="wait">
        {status === "loading" ? (
          <div className="mx-auto h-96 w-full max-w-md animate-pulse rounded-3xl bg-muted" />
        ) : session ? (
          <ProfilePanel key="profile" />
        ) : (
          <AuthPanel key="auth" />
        )}
      </AnimatePresence>
    </div>
  );
}

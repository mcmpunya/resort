"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { useI18n, formatMoney, formatDate } from "@/lib/i18n";
import { useApp } from "@/store/app-store";
import { Reveal, AnimatedCounter } from "./motion-primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Crown, Plus, Pencil, Trash2, Copy, KeyRound, TrendingUp, TrendingDown,
  CalendarDays, Mail, RefreshCw, ShieldCheck, Lock, Activity, Banknote, BedDouble, Percent,
} from "lucide-react";
import { cn } from "@/lib/utils";

const DAYS = [
  { id: 0, en: "Sun", ms: "Aha" },
  { id: 1, en: "Mon", ms: "Isn" },
  { id: 2, en: "Tue", ms: "Sel" },
  { id: 3, en: "Wed", ms: "Rab" },
  { id: 4, en: "Thu", ms: "Kha" },
  { id: 5, en: "Fri", ms: "Jum" },
  { id: 6, en: "Sat", ms: "Sab" },
];

interface PricingRule {
  id: string;
  name: string;
  description: string;
  kind: "DISCOUNT" | "SURCHARGE";
  mode: "PERCENT" | "FIXED";
  value: number;
  priority: number;
  startDate: string | null;
  endDate: string | null;
  daysOfWeek: string;
  minNights: number | null;
  maxNights: number | null;
  minDaysAhead: number | null;
  applyOnHoliday: boolean;
  active: boolean;
}

const emptyRule = {
  name: "",
  description: "",
  kind: "SURCHARGE" as const,
  mode: "PERCENT" as const,
  value: 10,
  priority: 100,
  startDate: "",
  endDate: "",
  daysOfWeek: [] as number[],
  minNights: "",
  maxNights: "",
  minDaysAhead: "",
  applyOnHoliday: false,
  active: true,
};

function RuleDialog({
  open,
  onClose,
  editing,
}: {
  open: boolean;
  onClose: () => void;
  editing: PricingRule | null;
}) {
  const { t, lang } = useI18n();
  const qc = useQueryClient();
  const [form, setForm] = useState<any>(emptyRule);

  // sync form when dialog opens
  const [lastOpen, setLastOpen] = useState(false);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) {
      setForm(
        editing
          ? {
              ...editing,
              startDate: editing.startDate ? editing.startDate.slice(0, 10) : "",
              endDate: editing.endDate ? editing.endDate.slice(0, 10) : "",
              daysOfWeek: JSON.parse(editing.daysOfWeek || "[]"),
              minNights: editing.minNights ?? "",
              maxNights: editing.maxNights ?? "",
              minDaysAhead: editing.minDaysAhead ?? "",
            }
          : emptyRule
      );
    }
  }

  const save = useMutation({
    mutationFn: async () => {
      const payload = {
        ...(editing ? { id: editing.id } : {}),
        name: form.name,
        description: form.description,
        kind: form.kind,
        mode: form.mode,
        value: Number(form.value),
        priority: Number(form.priority),
        startDate: form.startDate || null,
        endDate: form.endDate || null,
        daysOfWeek: form.daysOfWeek,
        minNights: form.minNights === "" ? null : Number(form.minNights),
        maxNights: form.maxNights === "" ? null : Number(form.maxNights),
        minDaysAhead: form.minDaysAhead === "" ? null : Number(form.minDaysAhead),
        applyOnHoliday: form.applyOnHoliday,
        active: form.active,
      };
      const res = await fetch("/api/admin/pricing-rules", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Save failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success(t.admin.save);
      qc.invalidateQueries({ queryKey: ["admin-rules"] });
      onClose();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const toggleDay = (d: number) =>
    setForm((f: any) => ({
      ...f,
      daysOfWeek: f.daysOfWeek.includes(d) ? f.daysOfWeek.filter((x: number) => x !== d) : [...f.daysOfWeek, d],
    }));

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editing ? t.admin.edit : t.admin.addRule}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4">
          <div>
            <Label>{t.admin.ruleName}</Label>
            <Input className="rounded-xl" value={form.name} onChange={(e) => setForm((f: any) => ({ ...f, name: e.target.value }))} />
          </div>
          <div>
            <Label>{t.admin.ruleDesc}</Label>
            <Input className="rounded-xl" value={form.description} onChange={(e) => setForm((f: any) => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>{t.admin.kind}</Label>
              <Select value={form.kind} onValueChange={(v) => setForm((f: any) => ({ ...f, kind: v }))}>
                <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="DISCOUNT">{t.admin.discount}</SelectItem>
                  <SelectItem value="SURCHARGE">{t.admin.surcharge}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{t.admin.mode}</Label>
              <Select value={form.mode} onValueChange={(v) => setForm((f: any) => ({ ...f, mode: v }))}>
                <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="PERCENT">{t.admin.percent}</SelectItem>
                  <SelectItem value="FIXED">{t.admin.fixed}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>{t.admin.value}</Label>
              <Input type="number" className="rounded-xl" value={form.value} onChange={(e) => setForm((f: any) => ({ ...f, value: e.target.value }))} />
            </div>
            <div>
              <Label>{t.admin.priority}</Label>
              <Input type="number" className="rounded-xl" value={form.priority} onChange={(e) => setForm((f: any) => ({ ...f, priority: e.target.value }))} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>{t.admin.dateRange}</Label>
              <Input type="date" className="rounded-xl" value={form.startDate} onChange={(e) => setForm((f: any) => ({ ...f, startDate: e.target.value }))} />
            </div>
            <div>
              <Label>&nbsp;</Label>
              <Input type="date" className="rounded-xl" value={form.endDate} onChange={(e) => setForm((f: any) => ({ ...f, endDate: e.target.value }))} />
            </div>
          </div>
          <div>
            <Label>{t.admin.daysOfWeek}</Label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {DAYS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => toggleDay(d.id)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
                    form.daysOfWeek.includes(d.id) ? "border-gold bg-gold/15 text-foreground" : "border-border text-muted-foreground hover:border-gold/50"
                  )}
                >
                  {lang === "ms" ? d.ms : d.en}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label>{t.admin.minNights}</Label>
              <Input type="number" className="rounded-xl" value={form.minNights} onChange={(e) => setForm((f: any) => ({ ...f, minNights: e.target.value }))} />
            </div>
            <div>
              <Label>{t.admin.maxNights}</Label>
              <Input type="number" className="rounded-xl" value={form.maxNights} onChange={(e) => setForm((f: any) => ({ ...f, maxNights: e.target.value }))} />
            </div>
            <div>
              <Label>{t.admin.minDaysAhead}</Label>
              <Input type="number" className="rounded-xl" value={form.minDaysAhead} onChange={(e) => setForm((f: any) => ({ ...f, minDaysAhead: e.target.value }))} />
            </div>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-border p-3">
            <Label className="text-sm">{t.admin.applyOnHoliday}</Label>
            <Switch checked={form.applyOnHoliday} onCheckedChange={(v) => setForm((f: any) => ({ ...f, applyOnHoliday: v }))} />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-border p-3">
            <Label className="text-sm">{t.admin.active}</Label>
            <Switch checked={form.active} onCheckedChange={(v) => setForm((f: any) => ({ ...f, active: v }))} />
          </div>
        </div>
        <DialogFooter className="mt-2">
          <Button variant="outline" onClick={onClose}>{t.admin.cancel}</Button>
          <Button disabled={save.isPending || !form.name} onClick={() => save.mutate()}>{t.admin.save}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PricingTab() {
  const { t, lang } = useI18n();
  const qc = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PricingRule | null>(null);

  const rulesQ = useQuery<{ rules: PricingRule[] }>({
    queryKey: ["admin-rules"],
    queryFn: async () => (await fetch("/api/admin/pricing-rules")).json(),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/admin/pricing-rules?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
    },
    onSuccess: () => {
      toast.success(t.admin.delete);
      qc.invalidateQueries({ queryKey: ["admin-rules"] });
    },
  });

  const rules = rulesQ.data?.rules ?? [];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{t.admin.rulesSub}</p>
        <Button className="rounded-full" onClick={() => { setEditing(null); setDialogOpen(true); }}>
          <Plus className="mr-1.5 h-4 w-4" /> {t.admin.addRule}
        </Button>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {rules.map((r, i) => {
          const dow = JSON.parse(r.daysOfWeek || "[]") as number[];
          return (
            <motion.div
              key={r.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className={cn("rounded-2xl border bg-card p-5", r.active ? "border-border" : "border-dashed border-border opacity-60")}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide", r.kind === "DISCOUNT" ? "bg-green-600/15 text-green-700 dark:text-green-400" : "bg-orange-600/15 text-orange-700 dark:text-orange-400")}>
                      {r.kind === "DISCOUNT" ? <TrendingDown className="h-3 w-3" /> : <TrendingUp className="h-3 w-3" />}
                      {r.kind === "DISCOUNT" ? t.admin.discount : t.admin.surcharge}
                    </span>
                    <Badge variant="outline" className="text-[10px]">P{r.priority}</Badge>
                    {!r.active && <Badge variant="secondary" className="text-[10px]">{t.admin.inactive}</Badge>}
                  </div>
                  <h3 className="font-heading mt-1.5 font-semibold">{r.name}</h3>
                  {r.description && <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{r.description}</p>}
                </div>
                <div className="font-heading shrink-0 text-2xl font-bold">
                  {r.mode === "PERCENT" ? `${r.value}%` : `RM${r.value}`}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] text-muted-foreground">
                {(r.startDate || r.endDate) && (
                  <span className="rounded-full bg-muted px-2 py-0.5">
                    <CalendarDays className="mr-0.5 inline h-2.5 w-2.5" />
                    {r.startDate ? r.startDate.slice(0, 10) : "…"} → {r.endDate ? r.endDate.slice(0, 10) : "…"}
                  </span>
                )}
                {dow.length > 0 && (
                  <span className="rounded-full bg-muted px-2 py-0.5">
                    {dow.map((d) => DAYS.find((x) => x.id === d)?.[lang === "ms" ? "ms" : "en"]).join(" · ")}
                  </span>
                )}
                {r.applyOnHoliday && <span className="rounded-full bg-gold/15 px-2 py-0.5 text-gold">🏖 holiday</span>}
                {r.minNights != null && <span className="rounded-full bg-muted px-2 py-0.5">≥ {r.minNights}N</span>}
                {r.minDaysAhead != null && <span className="rounded-full bg-muted px-2 py-0.5">≥ {r.minDaysAhead}d ahead</span>}
              </div>
              <div className="mt-3 flex justify-end gap-1.5">
                <Button size="sm" variant="ghost" className="rounded-full" onClick={() => { setEditing(r); setDialogOpen(true); }}>
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button size="sm" variant="ghost" className="rounded-full text-destructive" onClick={() => window.confirm(t.admin.confirmDelete) && del.mutate(r.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </motion.div>
          );
        })}
      </div>
      {rules.length === 0 && !rulesQ.isLoading && (
        <p className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">{t.admin.emptyRules}</p>
      )}
      <RuleDialog open={dialogOpen} onClose={() => setDialogOpen(false)} editing={editing} />
    </div>
  );
}

function KeysTab() {
  const { t } = useI18n();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [rateLimit, setRateLimit] = useState("60");
  const [newKey, setNewKey] = useState<string | null>(null);

  const keysQ = useQuery<{ keys: any[] }>({
    queryKey: ["admin-keys"],
    queryFn: async () => (await fetch("/api/admin/api-keys")).json(),
  });

  const create = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/admin/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, rateLimit: Number(rateLimit) }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Failed");
      return res.json();
    },
    onSuccess: (data) => {
      setNewKey(data.key);
      setName("");
      qc.invalidateQueries({ queryKey: ["admin-keys"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const toggle = useMutation({
    mutationFn: async ({ id, active }: { id: string; active: boolean }) => {
      const res = await fetch("/api/admin/api-keys", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, active }),
      });
      if (!res.ok) throw new Error("Failed");
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-keys"] }),
  });

  const revoke = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/admin/api-keys?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
    },
    onSuccess: () => {
      toast.success(t.admin.delete);
      qc.invalidateQueries({ queryKey: ["admin-keys"] });
    },
  });

  const copy = (v: string) => {
    navigator.clipboard.writeText(v);
    toast.success(t.common.copied);
  };

  return (
    <div>
      <p className="mb-4 text-sm text-muted-foreground">{t.admin.keysSub}</p>

      <div className="mb-6 flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-card p-4">
        <div className="min-w-40 flex-1">
          <Label>{t.admin.keyName}</Label>
          <Input className="rounded-xl" value={name} onChange={(e) => setName(e.target.value)} placeholder="OTA Channel Manager" />
        </div>
        <div className="w-36">
          <Label>{t.admin.rateLimitPerMin}</Label>
          <Input type="number" className="rounded-xl" value={rateLimit} onChange={(e) => setRateLimit(e.target.value)} />
        </div>
        <Button className="rounded-full" disabled={!name.trim() || create.isPending} onClick={() => create.mutate()}>
          <KeyRound className="mr-1.5 h-4 w-4" /> {t.admin.createKey}
        </Button>
      </div>

      {newKey && (
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="mb-6 rounded-2xl border-2 border-gold bg-gold/10 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-gold">
            <ShieldCheck className="h-4 w-4" /> {t.admin.keyCreated}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <code className="flex-1 overflow-x-auto rounded-xl bg-card px-3 py-2.5 font-mono text-sm">{newKey}</code>
            <Button size="icon" variant="outline" className="rounded-xl" onClick={() => copy(newKey)} aria-label={t.common.copy}>
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>
      )}

      <div className="space-y-2.5">
        {(keysQ.data?.keys ?? []).map((k) => (
          <motion.div key={k.id} layout className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
            <div>
              <div className="flex items-center gap-2 font-semibold">
                <KeyRound className="h-4 w-4 text-gold" /> {k.name}
                {!k.active && <Badge variant="secondary">{t.admin.inactive}</Badge>}
              </div>
              <div className="mt-0.5 font-mono text-xs text-muted-foreground">{k.prefix}••••••••••••</div>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Activity className="h-3.5 w-3.5" /> {k.usage}/{k.rateLimit} min
              </span>
              <span>{t.admin.lastUsed}: {k.lastUsedAt ? formatDate(k.lastUsedAt) : t.admin.never}</span>
              <Switch checked={k.active} onCheckedChange={(v) => toggle.mutate({ id: k.id, active: v })} />
              <Button size="icon" variant="ghost" className="text-destructive" onClick={() => window.confirm(t.admin.confirmDelete) && revoke.mutate(k.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        ))}
        {(keysQ.data?.keys ?? []).length === 0 && !keysQ.isLoading && (
          <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">{t.admin.noKeys}</p>
        )}
      </div>
    </div>
  );
}

function BookingsTab() {
  const { t, lang, loc } = useI18n();
  const qc = useQueryClient();
  const dataQ = useQuery<{ bookings: any[]; metrics: any }>({
    queryKey: ["admin-bookings"],
    queryFn: async () => (await fetch("/api/admin/bookings")).json(),
  });

  const setStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error("Failed");
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-bookings"] }),
  });

  const metrics = dataQ.data?.metrics;
  const bookings = dataQ.data?.bookings ?? [];

  return (
    <div>
      {/* Metrics */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: <Banknote className="h-5 w-5" />, label: t.admin.revenue, value: metrics?.revenue ?? 0, money: true },
          { icon: <CalendarDays className="h-5 w-5" />, label: t.admin.bookings30, value: metrics?.bookings30 ?? 0 },
          { icon: <BedDouble className="h-5 w-5" />, label: t.admin.avgRate, value: metrics?.avgRate ?? 0, money: true },
          { icon: <Percent className="h-5 w-5" />, label: t.admin.occupancy, value: metrics?.occupancy ?? 0, suffix: "%" },
        ].map((m) => (
          <div key={m.label} className="rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold/15 text-gold">{m.icon}</span>
              {m.label}
            </div>
            <div className="font-heading mt-2 text-2xl font-bold">
              {m.money ? formatMoney(m.value) : <AnimatedCounter value={m.value} suffix={m.suffix ?? ""} />}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-2.5">
        {bookings.map((b) => (
          <motion.div key={b.id} layout className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-gold">{b.reference}</span>
                <span className="font-semibold">{loc(b.room.nameEn, b.room.nameMs)}</span>
              </div>
              <div className="text-xs text-muted-foreground">
                {b.guestName} · {b.guestEmail} · {formatDate(b.checkIn, lang)} → {formatDate(b.checkOut, lang)}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="font-bold">{formatMoney(b.total, b.currency)}</div>
                <div className="text-[10px] text-muted-foreground">{b.source}</div>
              </div>
              <Select value={b.status} onValueChange={(v) => setStatus.mutate({ id: b.id, status: v })}>
                <SelectTrigger className="w-36 rounded-full" size="sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["CONFIRMED", "PENDING", "CHECKED_IN", "COMPLETED", "CANCELLED"].map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function EmailsTab() {
  const { t } = useI18n();
  const emailsQ = useQuery<{ emails: any[]; resendConfigured: boolean }>({
    queryKey: ["admin-emails"],
    queryFn: async () => (await fetch("/api/admin/emails")).json(),
  });

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{t.admin.emailsSub}</p>
        <Badge className={emailsQ.data?.resendConfigured ? "border-0 bg-green-600/15 text-green-700 dark:text-green-400" : "border-0 bg-gold/15 text-gold"}>
          <Mail className="mr-1 h-3 w-3" />
          {emailsQ.data?.resendConfigured ? "Resend live" : "Simulated (no RESEND_API_KEY)"}
        </Badge>
      </div>
      <div className="space-y-2">
        {(emailsQ.data?.emails ?? []).map((e) => (
          <motion.div key={e.id} layout className="rounded-2xl border border-border bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{e.subject}</div>
                <div className="text-xs text-muted-foreground">→ {e.to} · {e.type}</div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={cn(e.status === "SENT" && "border-green-600/40 text-green-600", e.status === "SIMULATED" && "border-gold/50 text-gold", e.status === "FAILED" && "border-destructive/50 text-destructive")}>
                  {e.status === "SENT" ? t.admin.emailSent : e.status === "SIMULATED" ? t.admin.emailSimulated : t.admin.emailFailed}
                </Badge>
                <span className="text-xs text-muted-foreground">{formatDate(e.createdAt)}</span>
              </div>
            </div>
            {e.error && <p className="mt-2 rounded-lg bg-destructive/10 p-2 text-xs text-destructive">{e.error}</p>}
          </motion.div>
        ))}
        {(emailsQ.data?.emails ?? []).length === 0 && !emailsQ.isLoading && (
          <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">—</p>
        )}
      </div>
    </div>
  );
}

export function AdminView() {
  const { t } = useI18n();
  const { data: session } = useSession();
  const { navigate } = useApp();

  if (!session || (session.user as any)?.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-md px-4 pb-24 pt-40 text-center">
        <div className="rounded-3xl border border-border bg-card p-10">
          <Lock className="mx-auto h-10 w-10 text-gold" />
          <h1 className="font-heading mt-4 text-2xl font-bold">{t.admin.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t.nav.signIn} — admin@ombakserene.my / admin1234</p>
          <Button className="mt-5 rounded-full" onClick={() => navigate("account")}>{t.nav.signIn}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-32 md:px-6">
      <Reveal>
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">
            <Crown className="h-4 w-4" /> {t.admin.title} <Crown className="h-4 w-4" />
          </div>
          <h1 className="font-heading mt-2 text-4xl font-bold">{t.admin.title}</h1>
          <p className="mt-2 text-muted-foreground">{t.admin.subtitle}</p>
        </div>
      </Reveal>

      <Tabs defaultValue="pricing">
        <TabsList className="mx-auto mb-6 grid w-full max-w-2xl grid-cols-4 rounded-full">
          <TabsTrigger value="pricing" className="rounded-full"><Percent className="mr-1 hidden h-4 w-4 sm:inline" />{t.admin.tabPricing}</TabsTrigger>
          <TabsTrigger value="keys" className="rounded-full"><KeyRound className="mr-1 hidden h-4 w-4 sm:inline" />{t.admin.tabKeys}</TabsTrigger>
          <TabsTrigger value="bookings" className="rounded-full"><CalendarDays className="mr-1 hidden h-4 w-4 sm:inline" />{t.admin.tabBookings}</TabsTrigger>
          <TabsTrigger value="emails" className="rounded-full"><Mail className="mr-1 hidden h-4 w-4 sm:inline" />{t.admin.tabEmails}</TabsTrigger>
        </TabsList>
        <TabsContent value="pricing"><PricingTab /></TabsContent>
        <TabsContent value="keys"><KeysTab /></TabsContent>
        <TabsContent value="bookings"><BookingsTab /></TabsContent>
        <TabsContent value="emails"><EmailsTab /></TabsContent>
      </Tabs>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Reveal } from "./motion-primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plug, Play, Copy, Terminal, ShieldCheck, Gauge } from "lucide-react";
import { cn } from "@/lib/utils";

const DEMO_KEY = "rsk_demo_0123456789abcdef0123456789abcdef";

interface Endpoint {
  method: "GET" | "POST";
  path: string;
  key: string; // i18n key
  sample?: string; // sample body
}

const ENDPOINTS: Endpoint[] = [
  { method: "GET", path: "/api/v1/rooms", key: "rooms" },
  { method: "GET", path: "/api/v1/rooms/rainforest-villa", key: "roomDetail" },
  { method: "GET", path: "/api/v1/availability?room=riverside-suite&checkIn=2026-11-10&checkOut=2026-11-13", key: "availability" },
  {
    method: "POST",
    path: "/api/v1/quote",
    key: "quote",
    sample: JSON.stringify({ roomSlug: "honeymoon-pavilion", checkIn: "2026-12-20", checkOut: "2026-12-24" }, null, 2),
  },
  { method: "GET", path: "/api/v1/reviews?room=rainforest-villa&limit=5", key: "reviews" },
  { method: "GET", path: "/api/v1/me", key: "me" },
];

export function ApiDocsView() {
  const { t } = useI18n();
  const [apiKey, setApiKey] = useState(DEMO_KEY);
  const [activePath, setActivePath] = useState<string | null>(null);
  const [response, setResponse] = useState<string>("");
  const [status, setStatus] = useState<{ code: number; ms: number } | null>(null);
  const [loading, setLoading] = useState(false);

  const tryIt = async (ep: Endpoint) => {
    setLoading(true);
    setActivePath(ep.path);
    setResponse("");
    const started = performance.now();
    try {
      const res = await fetch(ep.path, {
        method: ep.method,
        headers: {
          "x-api-key": apiKey || DEMO_KEY,
          ...(ep.sample ? { "Content-Type": "application/json" } : {}),
        },
        body: ep.sample || undefined,
      });
      const ms = Math.round(performance.now() - started);
      const json = await res.json();
      setStatus({ code: res.status, ms });
      setResponse(JSON.stringify(json, null, 2));
    } catch (e: any) {
      setStatus({ code: 0, ms: Math.round(performance.now() - started) });
      setResponse(String(e?.message ?? e));
    } finally {
      setLoading(false);
    }
  };

  const copy = (v: string) => {
    navigator.clipboard.writeText(v);
    toast.success(t.common.copied);
  };

  const curlFor = (ep: Endpoint) =>
    ep.method === "GET"
      ? `curl "https://your-domain${ep.path}" -H "x-api-key: ${apiKey || "YOUR_KEY"}"`
      : `curl -X POST "https://your-domain${ep.path}" \\\n  -H "x-api-key: ${apiKey || "YOUR_KEY"}" \\\n  -H "Content-Type: application/json" \\\n  -d '${ep.sample?.replace(/\n\s*/g, "")}'`;

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-32 md:px-6">
      <Reveal>
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">
            <Plug className="h-4 w-4" /> API <Plug className="h-4 w-4" />
          </div>
          <h1 className="font-heading mt-2 text-4xl font-bold">{t.api.title}</h1>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">{t.api.subtitle}</p>
        </div>
      </Reveal>

      {/* Key input + auth explanation */}
      <Reveal delay={1}>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="flex items-center gap-2 font-heading text-lg font-semibold">
              <ShieldCheck className="h-5 w-5 text-gold" /> {t.api.authHeader}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">{t.api.intro}</p>
            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">x-api-key</label>
              <div className="flex gap-2">
                <Input className="rounded-xl font-mono text-xs" value={apiKey} onChange={(e) => setApiKey(e.target.value)} />
                <Button variant="outline" size="icon" className="shrink-0 rounded-xl" onClick={() => copy(apiKey)} aria-label={t.common.copy}>
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{t.api.demoKeyNote}</p>
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="flex items-center gap-2 font-heading text-lg font-semibold">
              <Gauge className="h-5 w-5 text-gold" /> Rate limiting
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">{t.api.rateNote}</p>
            <div className="mt-4 space-y-2 font-mono text-xs">
              {["X-RateLimit-Limit: 60", "X-RateLimit-Remaining: 42", "X-RateLimit-Reset: 1761025800", "Retry-After: 17"].map((h) => (
                <div key={h} className="rounded-lg bg-muted px-3 py-1.5">{h}</div>
              ))}
            </div>
          </div>
        </div>
      </Reveal>

      {/* Endpoints */}
      <Reveal delay={2} className="mt-8">
        <h2 className="font-heading text-2xl font-semibold">{t.api.endpoints}</h2>
        <div className="mt-4 space-y-3">
          {ENDPOINTS.map((ep) => (
            <div key={ep.path} className={cn("overflow-hidden rounded-2xl border transition-colors", activePath === ep.path ? "border-gold/60" : "border-border", "bg-card")}>
              <div className="flex flex-wrap items-center gap-3 p-4">
                <Badge variant="outline" className={cn("font-mono text-[11px] font-bold", ep.method === "GET" ? "border-green-600/40 text-green-600 dark:text-green-400" : "border-orange-600/40 text-orange-600 dark:text-orange-400")}>
                  {ep.method}
                </Badge>
                <code className="min-w-0 flex-1 truncate font-mono text-sm">{ep.path}</code>
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => tryIt(ep)} disabled={loading}>
                  <Play className="mr-1 h-3 w-3" /> {t.api.tryIt}
                </Button>
                <Button size="sm" variant="ghost" className="rounded-full" onClick={() => copy(curlFor(ep))} aria-label="Copy curl">
                  <Terminal className="h-3.5 w-3.5" />
                </Button>
              </div>
              <p className="px-4 pb-4 text-sm text-muted-foreground">{t.api.endpoint[ep.key as keyof typeof t.api.endpoint]}</p>
              {ep.sample && (
                <pre className="mx-4 mb-4 overflow-x-auto rounded-xl bg-muted p-3 font-mono text-xs">{ep.sample}</pre>
              )}
              {activePath === ep.path && (
                <div className="border-t border-border bg-muted/40 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t.api.response}</span>
                    {status && (
                      <span className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold",
                        status.code >= 200 && status.code < 300 ? "bg-green-600/15 text-green-600" : status.code === 429 ? "bg-orange-600/15 text-orange-600" : "bg-red-600/15 text-red-600"
                      )}>
                        {status.code || "ERR"} · {status.ms}ms
                      </span>
                    )}
                  </div>
                  <pre className="max-h-72 overflow-auto rounded-xl bg-[oklch(0.2_0.03_160)] p-4 font-mono text-xs leading-relaxed text-[oklch(0.9_0.02_95)]">
                    {loading ? "…" : response || "—"}
                  </pre>
                </div>
              )}
            </div>
          ))}
        </div>
      </Reveal>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import NextLink from "next/link";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/button";
import { track } from "@/lib/analytics-client";
import { demoInquiries, uid } from "@/lib/demo-store";
import type { InquiryKind } from "@/lib/inquiry";

type FieldName = "companyName" | "storeName" | "contactName" | "email" | "phone" | "address" | "website" | "groupCapacity" | "organization" | "orgType" | "topic" | "message";
type Field = { name: FieldName; required?: boolean; type?: string; label?: string; options?: { value: string; label: string }[]; autoComplete?: string; wide?: boolean };

const eventFor = { listing: "listing_request", partner: "partner_inquiry", contact: "contact_inquiry" } as const;

const inputCls = "mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] outline-none focus:border-forest focus:ring-2 focus:ring-forest/20";

/**
 * 掲載希望・事業者・一般のお問い合わせフォーム。
 * サーバーが実際に送信（または保存）できた場合のみ「送信しました」と表示する。
 * 送信先が未設定のプレビューでは、その旨を表示し、このブラウザのデモ管理画面にだけ保存する。
 */
export function InquiryForm({ kind, fields, configured, defaults = {} }: { kind: InquiryKind; fields: Field[]; configured: boolean; defaults?: Partial<Record<FieldName, string>> }) {
  const t = useTranslations("forms");
  const locale = useLocale();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "saved" | "invalid" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const values: Record<string, string> = {};
    for (const f of fields) values[f.name] = String(fd.get(f.name) ?? "").trim();
    if (defaults.topic && !values.topic) values.topic = defaults.topic;
    const extra = String(fd.get("restaurant") ?? "");
    const payload = {
      kind,
      ...Object.fromEntries(Object.entries(values).filter(([, v]) => v !== "")),
      message: extra ? `[restaurant: ${extra}]\n${values.message}` : values.message,
      consent: fd.get("consent") === "on",
      locale,
      hp: String(fd.get("hp") ?? ""),
    };
    setState("sending");
    try {
      const res = await fetch("/api/inquiries", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      const data = (await res.json().catch(() => ({}))) as { configured?: boolean };
      if (res.ok) {
        track(eventFor[kind], { delivered: true });
        form.reset();
        return setState("sent");
      }
      if (res.status === 503 && data.configured === false) {
        demoInquiries.update((list) => [{ id: uid(), kind, at: new Date().toISOString(), fields: { ...values, ...(extra ? { restaurant: extra } : {}), locale }, status: "new" }, ...list]);
        track(eventFor[kind], { delivered: false });
        return setState("saved");
      }
      setState(res.status === 400 ? "invalid" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div role="status" className="flex gap-3 rounded-2xl border border-ok/30 bg-white p-5">
        <CheckCircle2 className="mt-0.5 shrink-0 text-ok" aria-hidden />
        <p className="font-semibold">{t("success")}</p>
      </div>
    );
  }
  if (state === "saved") {
    return (
      <div role="status" className="rounded-2xl border border-warn/40 bg-white p-5">
        <div className="flex gap-3">
          <Info className="mt-0.5 shrink-0 text-warn" aria-hidden />
          <p className="font-semibold">{t("notConfiguredSaved")}</p>
        </div>
        <NextLink href="/admin/inquiries" className="mt-3 inline-block text-sm font-semibold text-forest underline">{t("demoSavedLink")}</NextLink>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2" noValidate={false}>
      {!configured ? (
        <p className="flex gap-2 rounded-xl bg-terra-50 p-3.5 text-sm text-ink sm:col-span-2">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-terra-600" aria-hidden />
          {t("notConfigured")}
        </p>
      ) : null}
      {defaults.storeName && kind === "contact" ? <input type="hidden" name="restaurant" value={defaults.storeName} /> : null}
      {fields.map((f) => {
        const id = `f-${kind}-${f.name}`;
        const label = f.label ?? t(f.name);
        const common = { id, name: f.name, required: f.required, defaultValue: defaults[f.name] ?? "", className: inputCls, autoComplete: f.autoComplete };
        return (
          <div key={f.name} className={f.wide || f.name === "message" ? "sm:col-span-2" : undefined}>
            <label htmlFor={id} className="flex items-center gap-2 text-sm font-semibold">
              {label}
              <span className={f.required ? "rounded bg-terra px-1.5 py-0.5 text-[11px] text-white" : "text-[11px] font-normal text-ink-soft"}>{f.required ? t("required") : t("optional")}</span>
            </label>
            {f.options ? (
              <select {...common}>
                <option value="">{t("select")}</option>
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            ) : f.name === "message" ? (
              <textarea {...common} rows={6} maxLength={3000} />
            ) : (
              <input {...common} type={f.type ?? "text"} maxLength={f.name === "website" ? 300 : 200} />
            )}
          </div>
        );
      })}
      {/* ボット対策（画面には表示しない） */}
      <div aria-hidden className="hidden">
        <label>
          Leave empty
          <input name="hp" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="flex items-start gap-2.5 text-sm sm:col-span-2">
        <input type="checkbox" name="consent" required className="mt-1 size-4 accent-forest" />
        <span>
          {t("consent")}（<Link href="/privacy" className="text-forest underline">{t("privacyLink")}</Link>）
        </span>
      </label>
      {state === "invalid" || state === "error" ? (
        <p role="alert" className="text-sm font-semibold text-terra-600 sm:col-span-2">{state === "invalid" ? t("invalid") : t("error")}</p>
      ) : null}
      <div className="sm:col-span-2">
        <button type="submit" disabled={state === "sending"} className={buttonClass("primary", "lg", "w-full sm:w-auto")}>
          {state === "sending" ? t("sending") : t("submit")}
        </button>
      </div>
    </form>
  );
}

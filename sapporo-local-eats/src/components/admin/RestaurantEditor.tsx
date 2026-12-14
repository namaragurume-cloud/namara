"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { AlertTriangle, ArrowLeft, Trash2 } from "lucide-react";
import { areas } from "@/data/areas";
import { cuisines } from "@/data/cuisines";
import { localeLabels, locales, type Locale } from "@/i18n/locales";
import { saveRestaurant, targetLocales, translationState, useAdminRestaurants } from "@/lib/admin-store";
import { uid } from "@/lib/demo-store";
import type { ArtKind, LText, ReservationLink, ReservationType, Restaurant, Tri } from "@/lib/types";
import { Card, Field, PageTitle, StateChip, btn, inputCls } from "./ui";

const triLabel: Record<Tri, string> = { yes: "対応（確認済み）", no: "非対応", unknown: "要確認（未確認）" };
const reservationLabel: Record<ReservationType, string> = {
  official: "公式予約ページ",
  tabelog: "食べログ",
  hotpepper: "ホットペッパーグルメ",
  tablecheck: "TableCheck",
  other: "その他の外部予約サービス",
  phone: "電話予約",
  inquiry: "公式問い合わせ先",
};
const arts: ArtKind[] = ["jingisukan", "sushi", "seafood", "ramen", "soupcurry", "yakiniku", "izakaya", "washoku", "cafe", "other", "table"];
const today = () => new Date().toISOString().slice(0, 10);

function blank(): Restaurant {
  const id = `new-${uid()}`;
  const unknown: Tri = "unknown";
  return {
    id,
    slug: "",
    regionId: "sapporo",
    isDemo: false,
    published: false,
    name: { ja: "" },
    catchphrase: { ja: "" },
    description: { ja: "" },
    translationStatus: {},
    areaId: areas[0].id,
    cuisineIds: [],
    address: { ja: "" },
    location: { ...areas[0].center },
    phone: null,
    nearestStation: { ja: "" },
    walkMinutes: null,
    access: { ja: "" },
    budget: { min: 3000, max: 5000 },
    group: { maxGroup: null, maxSameTable: null, totalSeats: null, privateRoom: unknown, privateRoomCapacity: null, fullBuyout: unknown, buyoutCapacity: null, groupCourse: unknown },
    traveler: { foreignMenu: unknown, menuLanguages: [], staffLanguages: [], photoMenu: unknown, creditCard: unknown, qrPayment: unknown, icCard: unknown, kidsFriendly: unknown, vegetarian: unknown, vegan: unknown, halal: unknown, allergyConsult: unknown },
    hours: { ja: "" },
    closed: { ja: "" },
    reservations: [],
    website: null,
    sns: [],
    images: [{ art: "table", tone: 0, alt: { ja: "" } }],
    menus: [],
    verifiedAt: null,
    source: "",
    createdAt: today(),
    updatedAt: today(),
  };
}

const subscribeNoop = () => () => {};
function useHydrated() {
  return useSyncExternalStore(subscribeNoop, () => true, () => false);
}

export function RestaurantEditor({ id }: { id?: string }) {
  const hydrated = useHydrated();
  const list = useAdminRestaurants();
  if (!hydrated) return <p className="text-sm text-ink-soft">読み込み中…</p>;
  const found = id ? list.find((r) => r.id === id) : undefined;
  if (id && !found) {
    return (
      <div>
        <p>店舗が見つかりません。</p>
        <Link href="/admin/restaurants" className="text-forest underline">店舗一覧へ戻る</Link>
      </div>
    );
  }
  return <EditorForm key={found?.id ?? "new"} initial={found ?? blank()} isNew={!found} />;
}

function EditorForm({ initial, isNew }: { initial: Restaurant; isNew: boolean }) {
  const router = useRouter();
  const [r, setR] = useState<Restaurant>(initial);
  const [saved, setSaved] = useState(false);
  const set = (patch: Partial<Restaurant>) => {
    setSaved(false);
    setR((prev) => ({ ...prev, ...patch }));
  };
  const setGroup = (patch: Partial<Restaurant["group"]>) => set({ group: { ...r.group, ...patch } });
  const setTraveler = (patch: Partial<Restaurant["traveler"]>) => set({ traveler: { ...r.traveler, ...patch } });
  const setText = (key: "name" | "catchphrase" | "description" | "address" | "nearestStation" | "access" | "hours" | "closed", l: Locale, v: string) => {
    const next = { ...r[key] } as LText;
    if (l === "ja") next.ja = v;
    else if (v) next[l] = v;
    else delete next[l];
    set({ [key]: next } as Partial<Restaurant>);
  };
  const num = (v: string) => (v === "" ? null : Math.max(0, Number(v)));

  const problems: string[] = [];
  if (!r.name.ja) problems.push("店舗名（日本語）は必須です。");
  if (!/^[a-z0-9-]+$/.test(r.slug)) problems.push("スラッグは半角英小文字・数字・ハイフンで入力してください。");
  if (!r.isDemo && r.published && (!r.verifiedAt || !r.source)) problems.push("実在店舗を公開するには、情報確認日と出典の入力が必要です（推測で作成した情報は公開しません）。");
  if (r.reservations.some((l) => ["official", "tabelog", "hotpepper", "tablecheck", "other", "inquiry"].includes(l.type) && !l.demo && !/^https:\/\//.test(l.url ?? ""))) problems.push("予約導線のURLは確認済みの https:// から始まるURLを入力してください。");
  if (r.reservations.some((l) => l.type === "phone" && !l.demo && !l.phone)) problems.push("電話予約には電話番号を入力してください。");
  const blocking = problems.length > 0;

  function onSave() {
    if (blocking) return;
    saveRestaurant({ ...r, updatedAt: today() });
    setSaved(true);
    if (isNew) router.replace(`/admin/restaurants/${r.id}`);
  }

  const triSelect = (value: Tri, onChange: (v: Tri) => void, label: string) => (
    <Field label={label}>
      <select value={value} onChange={(e) => onChange(e.target.value as Tri)} className={inputCls}>
        {(Object.keys(triLabel) as Tri[]).map((t) => <option key={t} value={t}>{triLabel[t]}</option>)}
      </select>
    </Field>
  );

  const updateLink = (lid: string, patch: Partial<ReservationLink>) => set({ reservations: r.reservations.map((l) => (l.id === lid ? { ...l, ...patch } : l)) });

  return (
    <div className="pb-24">
      <Link href="/admin/restaurants" className="mb-3 inline-flex items-center gap-1 text-sm text-ink-soft hover:underline"><ArrowLeft size={14} aria-hidden />店舗一覧</Link>
      <PageTitle title={isNew ? "店舗の新規登録" : `店舗の編集：${initial.name.ja}`} lead="「要確認」は画面上で対応を断定しません。確認できた情報だけを「対応」にしてください。" />

      <div className="grid gap-5">
        <Card>
          <h2 className="mb-4 font-bold">基本情報</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="店舗名（日本語）*"><input className={inputCls} value={r.name.ja} onChange={(e) => setText("name", "ja", e.target.value)} /></Field>
            <Field label="店舗名（英語）"><input className={inputCls} value={r.name.en ?? ""} onChange={(e) => setText("name", "en", e.target.value)} /></Field>
            <Field label="スラッグ（URL）*" hint="例：sapporo-jingisukan-house"><input className={inputCls} value={r.slug} onChange={(e) => set({ slug: e.target.value.toLowerCase() })} /></Field>
            <Field label="読み方（ローマ字）"><input className={inputCls} value={r.nameReading ?? ""} onChange={(e) => set({ nameReading: e.target.value || undefined })} /></Field>
            <Field label="エリア">
              <select className={inputCls} value={r.areaId} onChange={(e) => set({ areaId: e.target.value })}>
                {areas.map((a) => <option key={a.id} value={a.id}>{a.name.ja}</option>)}
              </select>
            </Field>
            <fieldset>
              <legend className="mb-1 text-xs font-semibold text-ink-soft">料理ジャンル</legend>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
                {cuisines.map((c) => (
                  <label key={c.id} className="flex items-center gap-1.5">
                    <input type="checkbox" className="accent-forest" checked={r.cuisineIds.includes(c.id)} onChange={(e) => set({ cuisineIds: e.target.checked ? [...r.cuisineIds, c.id] : r.cuisineIds.filter((x) => x !== c.id) })} />
                    {c.name.ja}
                  </label>
                ))}
              </div>
            </fieldset>
            <Field label="予算（1人・下限 円）"><input type="number" className={inputCls} value={r.budget.min} onChange={(e) => set({ budget: { ...r.budget, min: Number(e.target.value) } })} /></Field>
            <Field label="予算（1人・上限 円）"><input type="number" className={inputCls} value={r.budget.max} onChange={(e) => set({ budget: { ...r.budget, max: Number(e.target.value) } })} /></Field>
            <Field label="住所（日本語）" className="md:col-span-2"><input className={inputCls} value={r.address.ja} onChange={(e) => setText("address", "ja", e.target.value)} /></Field>
            <Field label="最寄り駅"><input className={inputCls} value={r.nearestStation.ja} onChange={(e) => setText("nearestStation", "ja", e.target.value)} /></Field>
            <Field label="駅から徒歩（分）"><input type="number" className={inputCls} value={r.walkMinutes ?? ""} onChange={(e) => set({ walkMinutes: num(e.target.value) })} /></Field>
            <Field label="緯度"><input type="number" step="0.0001" className={inputCls} value={r.location.lat} onChange={(e) => set({ location: { ...r.location, lat: Number(e.target.value) } })} /></Field>
            <Field label="経度"><input type="number" step="0.0001" className={inputCls} value={r.location.lng} onChange={(e) => set({ location: { ...r.location, lng: Number(e.target.value) } })} /></Field>
            <Field label="電話番号" hint="確認できた番号のみ"><input className={inputCls} value={r.phone ?? ""} onChange={(e) => set({ phone: e.target.value || null })} /></Field>
            <Field label="公式サイト" hint="確認できたURLのみ"><input type="url" className={inputCls} value={r.website ?? ""} onChange={(e) => set({ website: e.target.value || null })} /></Field>
            <Field label="営業時間"><input className={inputCls} value={r.hours.ja} onChange={(e) => setText("hours", "ja", e.target.value)} /></Field>
            <Field label="定休日"><input className={inputCls} value={r.closed.ja} onChange={(e) => setText("closed", "ja", e.target.value)} /></Field>
          </div>
        </Card>

        <Card>
          <h2 className="mb-1 font-bold">グループ対応</h2>
          <p className="mb-4 text-xs text-ink-soft">受け入れ可能な人数です。空席状況を示すものではありません。不明な項目は空欄（＝要確認）のままにしてください。</p>
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="グループ最大受け入れ人数"><input type="number" className={inputCls} value={r.group.maxGroup ?? ""} onChange={(e) => setGroup({ maxGroup: num(e.target.value) })} /></Field>
            <Field label="同じテーブルで食事できる最大人数"><input type="number" className={inputCls} value={r.group.maxSameTable ?? ""} onChange={(e) => setGroup({ maxSameTable: num(e.target.value) })} /></Field>
            <Field label="総席数"><input type="number" className={inputCls} value={r.group.totalSeats ?? ""} onChange={(e) => setGroup({ totalSeats: num(e.target.value) })} /></Field>
            {triSelect(r.group.privateRoom, (v) => setGroup({ privateRoom: v }), "個室")}
            <Field label="個室の人数（最小〜最大）">
              <div className="flex items-center gap-2">
                <input type="number" className={inputCls} value={r.group.privateRoomCapacity?.min ?? ""} onChange={(e) => setGroup({ privateRoomCapacity: e.target.value ? { min: Number(e.target.value), max: r.group.privateRoomCapacity?.max ?? Number(e.target.value) } : null })} />
                〜
                <input type="number" className={inputCls} value={r.group.privateRoomCapacity?.max ?? ""} onChange={(e) => setGroup({ privateRoomCapacity: e.target.value ? { min: r.group.privateRoomCapacity?.min ?? 1, max: Number(e.target.value) } : null })} />
              </div>
            </Field>
            {triSelect(r.group.groupCourse, (v) => setGroup({ groupCourse: v }), "団体向けコース")}
            {triSelect(r.group.fullBuyout, (v) => setGroup({ fullBuyout: v }), "貸切")}
            <Field label="貸切の人数"><input type="number" className={inputCls} value={r.group.buyoutCapacity ?? ""} onChange={(e) => setGroup({ buyoutCapacity: num(e.target.value) })} /></Field>
          </div>
        </Card>

        <Card>
          <h2 className="mb-1 font-bold">旅行者向け情報</h2>
          <p className="mb-4 text-xs text-ink-soft">食事制限・アレルギーは、店舗に確認できた場合のみ「対応」にしてください。</p>
          <div className="grid gap-4 md:grid-cols-3">
            {triSelect(r.traveler.foreignMenu, (v) => setTraveler({ foreignMenu: v }), "外国語メニュー")}
            {triSelect(r.traveler.photoMenu, (v) => setTraveler({ photoMenu: v }), "写真付きメニュー")}
            {triSelect(r.traveler.kidsFriendly, (v) => setTraveler({ kidsFriendly: v }), "子ども連れ")}
            {triSelect(r.traveler.creditCard, (v) => setTraveler({ creditCard: v }), "クレジットカード")}
            {triSelect(r.traveler.qrPayment, (v) => setTraveler({ qrPayment: v }), "QRコード決済")}
            {triSelect(r.traveler.icCard, (v) => setTraveler({ icCard: v }), "交通系IC")}
            {triSelect(r.traveler.vegetarian, (v) => setTraveler({ vegetarian: v }), "ベジタリアン")}
            {triSelect(r.traveler.vegan, (v) => setTraveler({ vegan: v }), "ヴィーガン")}
            {triSelect(r.traveler.halal, (v) => setTraveler({ halal: v }), "ハラール")}
            {triSelect(r.traveler.allergyConsult, (v) => setTraveler({ allergyConsult: v }), "アレルギー相談")}
            {(["menuLanguages", "staffLanguages"] as const).map((key) => (
              <fieldset key={key}>
                <legend className="mb-1 text-xs font-semibold text-ink-soft">{key === "menuLanguages" ? "メニューの言語" : "スタッフの対応言語（日本語以外）"}</legend>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
                  {targetLocales.map((l) => (
                    <label key={l} className="flex items-center gap-1">
                      <input type="checkbox" className="accent-forest" checked={r.traveler[key].includes(l)} onChange={(e) => setTraveler({ [key]: e.target.checked ? [...r.traveler[key], l] : r.traveler[key].filter((x) => x !== l) })} />
                      {localeLabels[l].native}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-bold">予約導線</h2>
              <p className="text-xs text-ink-soft">本サイトでは予約を受け付けません。確認できた外部予約先のみ登録してください（推測でURLを作成しない）。</p>
            </div>
            <select
              className={`${inputCls} w-auto`}
              value=""
              aria-label="予約導線を追加"
              onChange={(e) => {
                if (!e.target.value) return;
                set({ reservations: [...r.reservations, { id: uid(), type: e.target.value as ReservationType, demo: r.isDemo, checkedAt: today() }] });
              }}
            >
              <option value="">＋ 予約導線を追加</option>
              {(Object.keys(reservationLabel) as ReservationType[]).map((t) => <option key={t} value={t}>{reservationLabel[t]}</option>)}
            </select>
          </div>
          {r.reservations.length === 0 ? <p className="text-sm text-ink-soft">未登録（店舗ページには「予約方法は店舗へご確認ください」と表示されます）。</p> : null}
          <ul className="grid gap-3">
            {r.reservations.map((l) => (
              <li key={l.id} className="grid items-end gap-3 rounded-xl border border-line p-3 md:grid-cols-[10rem_1fr_9rem_auto]">
                <p className="text-sm font-semibold">{reservationLabel[l.type]}{l.demo ? <span className="ml-1 text-xs text-terra-600">（デモ）</span> : null}</p>
                {l.type === "phone" ? (
                  <Field label="電話番号"><input className={inputCls} value={l.phone ?? ""} onChange={(e) => updateLink(l.id, { phone: e.target.value })} /></Field>
                ) : (
                  <Field label={l.type === "other" ? "URL（サービス名はラベルに）" : "URL"}><input type="url" className={inputCls} value={l.url ?? ""} placeholder="https://" onChange={(e) => updateLink(l.id, { url: e.target.value })} /></Field>
                )}
                <Field label="確認日"><input type="date" className={inputCls} value={l.checkedAt ?? ""} onChange={(e) => updateLink(l.id, { checkedAt: e.target.value })} /></Field>
                <button type="button" className={btn("danger")} onClick={() => set({ reservations: r.reservations.filter((x) => x.id !== l.id) })} aria-label="削除"><Trash2 size={16} aria-hidden /></button>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h2 className="mb-1 font-bold">紹介文と翻訳</h2>
          <p className="mb-4 text-xs text-ink-soft">原文は日本語です。自動翻訳を貼り付けた場合は「未確認」のままにし、ネイティブ確認後に「確認済み」にしてください。</p>
          <div className="grid gap-5">
            {locales.map((l) => {
              const isJa = l === "ja";
              const tl = l as Exclude<Locale, "ja">;
              return (
                <fieldset key={l} className="rounded-xl border border-line p-4">
                  <legend className="flex items-center gap-2 px-1 text-sm font-semibold">
                    {localeLabels[l].native}
                    {isJa ? <span className="text-xs font-normal text-ink-soft">（原文）</span> : <StateChip state={translationState(r.description, r.translationStatus, tl)} />}
                  </legend>
                  <div className="grid gap-3">
                    {!isJa ? <Field label="店舗名"><input className={inputCls} value={r.name[tl] ?? ""} onChange={(e) => setText("name", l, e.target.value)} /></Field> : null}
                    <Field label="キャッチコピー"><input className={inputCls} value={(isJa ? r.catchphrase.ja : r.catchphrase[tl]) ?? ""} onChange={(e) => setText("catchphrase", l, e.target.value)} /></Field>
                    <Field label="紹介文"><textarea rows={3} className={inputCls} value={(isJa ? r.description.ja : r.description[tl]) ?? ""} onChange={(e) => setText("description", l, e.target.value)} /></Field>
                    {!isJa ? (
                      <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" className="accent-forest" checked={r.translationStatus[tl] === "reviewed"} onChange={(e) => set({ translationStatus: { ...r.translationStatus, [tl]: e.target.checked ? "reviewed" : "unreviewed" } })} />
                        翻訳を確認済みにする
                      </label>
                    ) : null}
                  </div>
                </fieldset>
              );
            })}
          </div>
        </Card>

        <Card>
          <h2 className="mb-1 font-bold">画像</h2>
          <p className="mb-4 text-xs text-ink-soft">写真は利用許諾を確認したもののみ登録します（Instagram 投稿や店舗の画像を無断転載しない）。写真のアップロードは Supabase Storage 接続後に有効になります。現在は写真がない場合のイラストを選べます。</p>
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="イラストの種類">
              <select className={inputCls} value={r.images[0]?.art ?? "table"} onChange={(e) => set({ images: [{ ...(r.images[0] ?? { alt: { ja: "" } }), art: e.target.value as ArtKind }, ...r.images.slice(1)] })}>
                {arts.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </Field>
            <Field label="写真の出典・許諾メモ"><input className={inputCls} value={r.images[0]?.credit ?? ""} onChange={(e) => set({ images: [{ ...(r.images[0] ?? { art: "table", alt: { ja: "" } }), credit: e.target.value }, ...r.images.slice(1)] })} /></Field>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-bold">確認情報・公開設定</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="情報確認日"><input type="date" className={inputCls} value={r.verifiedAt ?? ""} onChange={(e) => set({ verifiedAt: e.target.value || null })} /></Field>
            <Field label="情報の出典" hint="例：店舗への電話確認（2026-12-01）、店舗公式サイト" className="md:col-span-2"><input className={inputCls} value={r.source} onChange={(e) => set({ source: e.target.value })} /></Field>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="size-4 accent-forest" checked={r.isDemo} onChange={(e) => set({ isDemo: e.target.checked })} />
              デモ店舗（架空）として表示する
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="size-4 accent-forest" checked={r.published} onChange={(e) => set({ published: e.target.checked })} />
              公開する
            </label>
          </div>
        </Card>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-white/95 px-4 py-3 backdrop-blur md:left-60">
        <div className="flex flex-wrap items-center justify-end gap-3">
          {problems.length ? (
            <ul className="mr-auto text-xs text-terra-600">
              {problems.map((p) => <li key={p} className="flex gap-1"><AlertTriangle size={14} className="shrink-0" aria-hidden />{p}</li>)}
            </ul>
          ) : saved ? (
            <p role="status" className="mr-auto text-sm text-forest">このブラウザに保存しました（公開サイト・データベースには反映されません）。</p>
          ) : null}
          {!isNew && r.published ? <a href={`/ja/restaurants/${r.slug}`} target="_blank" rel="noreferrer" className={btn("ghost")}>公開ページ（サンプル）</a> : null}
          <button type="button" onClick={onSave} disabled={blocking} className={btn("primary")}>保存</button>
        </div>
      </div>
    </div>
  );
}

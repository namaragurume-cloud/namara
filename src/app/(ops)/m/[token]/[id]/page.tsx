import Link from "next/link";
import { notFound } from "next/navigation";
import { SubmitButton } from "@/components/ops/client";
import { DateCalendar } from "@/components/ops/DateCalendar";
import { addressFor, hasLocations, locationOf } from "@/lib/ops/locations";
import { ShopLinks } from "@/components/ops/ShopLinks";
import { DemoBanner } from "@/components/ops/DemoBanner";
import { VideoUploader } from "@/components/ops/VideoUploader";
import { VideoView } from "@/components/ops/VideoView";
import { latestVideo, revisionComment, videoEnabled, videoStage, videoStageLabel } from "@/lib/ops/video-state";
import { blobAccess, blobAuth, videoStorage } from "@/lib/ops/video-store";
import { Badge, Card, Field, Flash, inputClass } from "@/components/ops/ui";
import { fmtDate, fmtDateLong, fmtPostDates, fmtSlot, jstDate } from "@/lib/ops/dates";
import { db } from "@/lib/ops/db";
import { findCreatorByToken, offerOf, slotLabel } from "@/lib/ops/service";
import { describeFlex, findSlot, flexDates, flexTimes, isFlex } from "@/lib/ops/slots";
import { InsightView } from "@/components/ops/InsightView";
import { ShotUploader } from "@/components/ops/ShotUploader";
import { isComplete, platformLabel, screenshotGuide } from "@/lib/ops/insight-fields";
import { listShots } from "@/lib/ops/insights";
import type { Platform } from "@/lib/ops/types";
import { isAiConfigured } from "@/lib/ops/vision";
import { rechoosePostDateAction, respond, savePostUrl } from "../../actions";

export const metadata = { title: "PRのご依頼" };

export default async function AssignmentPage({ params, searchParams }: { params: Promise<{ token: string; id: string }>; searchParams: Promise<{ flash?: string }> }) {
  const [{ token, id }, { flash }] = await Promise.all([params, searchParams]);
  const creator = await findCreatorByToken(token);
  const a = creator ? await db.get("assignments", id) : null;
  if (!creator || !a || a.creatorId !== creator.id) notFound();
  const c = await db.get("campaigns", a.campaignId);
  if (!c) notFound();
  const r = await db.get("restaurants", c.restaurantId);
  const today = jstDate();
  const locked = Boolean(a.confirmedNotifiedAt);
  const multiLoc = hasLocations(c);
  const myLoc = locationOf(c, a);
  const myAddress = addressFor(r, c, a);
  // 候補日が1日1枠で、時間がどの日も同じなら、発信者は日付だけをカレンダーで選ぶ（候補が2つ以上のとき）
  const slotTimes = new Set(c.slots.map((s) => `${s.start}${s.end ? `〜${s.end}` : ""}`));
  const sameTime = c.slots.length >= 2 && slotTimes.size === 1 && new Set(c.slots.map((s) => s.date)).size === c.slots.length ? [...slotTimes][0] : null;
  const closed = Boolean(c.reportSentAt);
  // 実施済みとして登録した投稿（参加の回答はいらない）。印のない古いデータは、登録時に送信・回答・確定が同時刻
  const recordedPast = a.recordedPast || (a.sentVia === "manual" && Boolean(a.sentAt) && a.respondedAt === a.sentAt && a.confirmedNotifiedAt === a.sentAt);
  const confirmed = a.status === "accepted" && a.confirmedSlotId && locked;
  const reshootPending = Boolean(a.reshootAt && a.reshootAt === a.rescheduleRequestedAt);
  // 投稿の報告：撮影日を過ぎて、動画チェックがある案件はOKになってから（投稿日を本人が入力する投稿は常に）
  const shotDate = findSlot(c, a.confirmedSlotId)?.date;
  const showPostReport = Boolean(a.postDateByCreator || a.postUrl || (shotDate && shotDate <= today && (!videoEnabled(c) || videoStage(a, c) === "approved")));
  const postDue = !a.postUrl && Boolean(a.postDateByCreator || (a.plannedPostDate && a.plannedPostDate <= today));
  const i = a.insight;
  const vStage = videoStage(a, c);
  const shots = confirmed ? await listShots(a.id) : [];
  const fromCreator: Platform | undefined = /tiktok/i.test(creator.platform) ? "tiktok" : /instagram/i.test(creator.platform) ? "instagram" : undefined;
  const guidePlatforms: Platform[] = a.platform ? [a.platform] : fromCreator ? [fromCreator] : ["instagram", "tiktok"];

  return (
    <>
    <DemoBanner who="creator" />
    <div className="mx-auto max-w-xl space-y-4 px-4 py-6">
      <Link href={`/m/${token}`} className="text-sm text-muted">
        ← {creator.name}さんのページ
      </Link>
      <header>
        <p className="text-xs font-bold tracking-widest text-brand">PRのご依頼</p>
        <h1 className="text-xl font-extrabold">{r?.name}</h1>
        <p className="text-sm text-muted">{c.title}</p>
        <ShopLinks r={r} className="mt-2" />
      </header>
      <Flash text={flash} />

      {a.reRequestedAt && a.status === "sent" && !a.rescheduleRequestedAt && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed">
          <p className="font-bold text-amber-900">改めてのご相談です</p>
          {a.reRequestNote && <p className="mt-1">{a.reRequestNote}</p>}
          <p className="mt-1">参加できそうでしたら、下の「ご回答」から選び直してください。今回も難しい場合は「今回は見送る」のままで大丈夫です。</p>
        </div>
      )}

      {a.rescheduleRequestedAt && a.status === "sent" && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed">
          <p className="font-bold text-amber-900">{reshootPending ? "撮り直し（再撮影）をお願いしています" : "撮影日時の再調整をお願いしています"}</p>
          {a.rescheduleReason && <p className="mt-1 whitespace-pre-wrap">理由：{a.rescheduleReason}</p>}
          {a.previousSlotId && <p className="mt-1">これまでの撮影日時：{slotLabel(c, a.previousSlotId)}</p>}
          <p className="mt-1">お手数ですが、下の「ご回答」から{reshootPending ? "もう一度撮影できる日時と投稿日を選んでください" : "参加できる日時を選び直してください"}。</p>
        </div>
      )}

      {confirmed && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-xs font-bold text-emerald-800">撮影日が確定しました</p>
          <p className="mt-1 text-lg font-extrabold">{slotLabel(c, a.confirmedSlotId)}</p>
          <p className="mt-1 text-sm">
            投稿日：{a.plannedPostDate ? fmtDateLong(a.plannedPostDate) : a.postDateByCreator ? "下の「投稿のインサイト」で入力してください" : `${fmtPostDates(c)}のいずれか`}
          </p>
          {myLoc && <p className="mt-1 text-sm font-bold">撮影する店舗：{myLoc.name}</p>}
          {myAddress && <p className="mt-1 text-sm">住所：{myAddress}</p>}
          <p className="mt-2 text-xs text-muted">日程の変更が必要な場合は、担当者に直接ご連絡ください。</p>
        </div>
      )}

      {confirmed && a.postDateRequestedAt && !closed && (
        <div className="rounded-2xl border border-sky-300 bg-sky-50 p-4 text-sm">
          <p className="font-bold text-sky-900">投稿日の再調整のお願い</p>
          {a.postDateRequestReason && <p className="mt-1 whitespace-pre-wrap">理由：{a.postDateRequestReason}</p>}
          <p className="mt-1">現在の投稿日：{a.plannedPostDate ? fmtDateLong(a.plannedPostDate) : "未定"}</p>
          <p className="mt-1">お手数ですが、下のカレンダーから投稿日を選び直してください。撮影日時は変わりません。</p>
          <form action={rechoosePostDateAction.bind(null, token, a.id)} className="mt-3 space-y-3">
            <DateCalendar name="plannedPostDate" mode="single" initial={[]} allowed={c.postDates?.length ? c.postDates : undefined} today={today} />
            <SubmitButton className="w-full">この日に投稿日を変更する</SubmitButton>
          </form>
        </div>
      )}

      {confirmed && c.shootBrief && (a.briefSentAt || a.briefFailedAt) && (
        <Card title="撮影の詳細">
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{c.shootBrief}</p>
        </Card>
      )}

      <Card title="依頼内容">
        <dl className="space-y-3 text-sm">
          {c.description && (
            <div>
              <dt className="text-xs font-bold text-muted">PR内容</dt>
              <dd className="whitespace-pre-wrap">{c.description}</dd>
            </div>
          )}
          {offerOf(a, c) && (
            <div>
              <dt className="text-xs font-bold text-muted">報酬・特典</dt>
              <dd className="whitespace-pre-wrap">{offerOf(a, c)}</dd>
            </div>
          )}
          {c.conditions && (
            <div>
              <dt className="text-xs font-bold text-muted">投稿条件</dt>
              <dd className="whitespace-pre-wrap">{c.conditions}</dd>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <dt className="text-xs font-bold text-muted">回答期限</dt>
              <dd>{fmtDateLong(c.replyDeadline)}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-muted">投稿日</dt>
              <dd>{fmtPostDates(c)}</dd>
            </div>
          </div>
          {multiLoc ? (
            <div>
              <dt className="text-xs font-bold text-muted">撮影する店舗（回答で選んでください）</dt>
              <dd>{c.locations!.map((l) => l.name).join("・")}</dd>
            </div>
          ) : (
            myAddress && (
              <div>
                <dt className="text-xs font-bold text-muted">{myLoc ? `住所（${myLoc.name}）` : "住所"}</dt>
                <dd>{myAddress}</dd>
              </div>
            )
          )}
        </dl>
      </Card>

      {/* 実施済みとして記録した投稿（あなたが登録）は、参加の回答がいらない */}
      {!closed && !recordedPast && (
        <Card
          title={locked ? "あなたの回答" : "ご回答"}
          actions={a.respondedAt && <Badge tone={a.status === "accepted" ? "green" : "gray"}>{a.status === "accepted" ? "参加で回答済み" : a.status === "declined" ? "見送りで回答済み" : ""}</Badge>}
        >
          <form action={respond.bind(null, token, a.id)} className="space-y-4">
            {!locked && (
              <fieldset>
                <legend className="mb-2 text-sm font-bold">参加しますか？</legend>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-3 py-3 font-bold has-[:checked]:border-brand has-[:checked]:bg-brand/5 has-[:checked]:text-brand">
                    <input type="radio" name="answer" value="yes" defaultChecked={a.status !== "declined"} className="sr-only" />
                    参加する
                  </label>
                  <label className="flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-3 py-3 font-bold has-[:checked]:border-zinc-500 has-[:checked]:bg-zinc-100">
                    <input type="radio" name="answer" value="no" defaultChecked={a.status === "declined"} className="sr-only" />
                    今回は見送る
                  </label>
                </div>
              </fieldset>
            )}
            {locked && <input type="hidden" name="answer" value="yes" />}
            {!locked && (
              <DaySection n={1} tone="brand" title="撮影日" sub="お店に行って撮影する日">
                {multiLoc && (
                  <fieldset>
                    <legend className="mb-1 text-sm font-bold">撮影する店舗を選んでください</legend>
                    <div className="space-y-1.5">
                      {c.locations!.map((l) => (
                        <label key={l.id} className="flex items-start gap-3 rounded-xl border border-line bg-white px-3 py-3 has-[:checked]:border-brand has-[:checked]:bg-brand/5">
                          <input type="radio" name="locationId" value={l.id} defaultChecked={a.locationId === l.id} className="mt-1 size-5 accent-[var(--brand)]" />
                          <span className="min-w-0">
                            <b>{l.name}</b>
                            {l.address && <span className="block text-xs text-muted">{l.address}</span>}
                            {l.note && <span className="block whitespace-pre-wrap text-xs text-muted">{l.note}</span>}
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )}
              {isFlex(c) && (
                <fieldset>
                  <legend className="mb-1 text-sm font-bold">ご希望の撮影日時を選んでください（第3希望まで）</legend>
                  <p className="mb-2 text-xs leading-relaxed text-muted">
                    撮影できる期間：{describeFlex(c.flex!)}
                    <br />
                    第1希望から順に調整して、撮影日時をご連絡します。第2・第3希望は空欄でもOKです（見送る場合は選ばなくてOK）。
                  </p>
                  <div className="space-y-2">
                    {[0, 1, 2].map((n) => {
                      const cur = findSlot(c, a.availableSlotIds[n]);
                      return (
                        <div key={n} className="grid grid-cols-[4.5rem_1fr_6.5rem] items-center gap-2">
                          <span className="text-sm font-bold">第{n + 1}希望</span>
                          <select name={`pref${n}Date`} defaultValue={cur?.date ?? ""} className={inputClass} aria-label={`第${n + 1}希望の日付`}>
                            <option value="">日付を選ぶ</option>
                            {flexDates(c.flex!, today).map((d) => (
                              <option key={d} value={d}>
                                {fmtDate(d)}
                              </option>
                            ))}
                          </select>
                          <select name={`pref${n}Time`} defaultValue={cur?.start ?? ""} className={inputClass} aria-label={`第${n + 1}希望の時刻`}>
                            <option value="">時刻</option>
                            {flexTimes(c.flex!).map((t) => (
                              <option key={t} value={t}>
                                {t}〜
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                </fieldset>
              )}
              {!isFlex(c) && sameTime && (
                <fieldset>
                  <legend className="mb-1 text-sm font-bold">撮影に行ける日をすべて選んでください</legend>
                  <p className="mb-2 text-xs text-muted">
                    時間はどの日も <b className="text-ink">{sameTime}</b> です。赤い日から、行ける日をすべてタップしてください。選んだ中から撮影日を決めてご連絡します（見送る場合は選ばなくてOK）。
                  </p>
                  <DateCalendar
                    name="slot"
                    mode="multi"
                    initial={c.slots.filter((s) => a.availableSlotIds.includes(s.id)).map((s) => s.date)}
                    allowed={c.slots.map((s) => s.date)}
                    values={Object.fromEntries(c.slots.map((s) => [s.date, s.id]))}
                    today={today}
                    selectedLabel="選んだ撮影日"
                  />
                </fieldset>
              )}
              {!isFlex(c) && !sameTime && (
                <fieldset>
                  <legend className="mb-1 text-sm font-bold">撮影に行ける日時をすべて選んでください</legend>
                  <p className="mb-2 text-xs text-muted">選んだ中から撮影日を決めてご連絡します（見送る場合は選ばなくてOK）。</p>
                  <div className="space-y-1.5">
                    {c.slots.map((s) => (
                      <label key={s.id} className="flex items-center gap-3 rounded-xl border border-line bg-white px-3 py-3 has-[:checked]:border-brand has-[:checked]:bg-brand/5">
                        <input type="checkbox" name="slot" value={s.id} defaultChecked={a.availableSlotIds.includes(s.id)} disabled={s.date < today} className="size-5 accent-[var(--brand)]" />
                        <span className="font-bold">{fmtSlot(s)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
              </DaySection>
            )}
            <DaySection n={locked ? undefined : 2} tone="sky" title="投稿日" sub="SNSに投稿する日（撮影日とは別です）" required={Boolean(c.postDates?.length) && !locked}>
              <p className="text-xs text-muted">{c.postDates?.length ? "青い日から、投稿する日を1日選んでください（参加する場合）。" : "投稿する日を選んでください。"}</p>
              <DateCalendar
                name="plannedPostDate"
                mode="single"
                initial={a.plannedPostDate ? [a.plannedPostDate] : []}
                allowed={c.postDates?.length ? c.postDates : undefined}
                today={today}
                tone="sky"
                selectedLabel="選んだ投稿日"
              />
            </DaySection>
            <fieldset>
              <legend className="mb-2 text-sm font-bold">何名で来店しますか？</legend>
              <div className="grid grid-cols-2 gap-2">
                {[
                  [1, "1人", "本人のみ"],
                  [2, "2人", "本人＋同伴1名"],
                ].map(([n, label, sub]) => (
                  <label key={n} className="flex flex-col items-center rounded-xl border border-line bg-white px-3 py-2.5 has-[:checked]:border-brand has-[:checked]:bg-brand/5 has-[:checked]:text-brand">
                    <input type="radio" name="partySize" value={n} defaultChecked={(a.partySize ?? 1) === n} className="sr-only" />
                    <b>{label}</b>
                    <span className="text-xs text-muted">{sub}</span>
                  </label>
                ))}
              </div>
              <p className="mt-1 text-xs text-muted">同伴の飲食代の扱いは「報酬・特典」をご確認ください。3人以上の場合はメモに書いてください。</p>
            </fieldset>
            <Field label="お店に伝えておきたいこと（任意）" hint="例：お子様連れ・ベビーカーあり。お店の予定表に表示されます">
              <input name="partyNote" defaultValue={a.partyNote} maxLength={100} className={inputClass} />
            </Field>
            <Field label="メモ（任意）" hint="苦手な食材、時間の希望など">
              <textarea name="note" rows={2} defaultValue={a.note} className={inputClass} />
            </Field>
            <SubmitButton className="w-full">{a.respondedAt ? "回答を更新する" : "回答する"}</SubmitButton>
          </form>
        </Card>
      )}

      {confirmed && videoEnabled(c) && (
        <Card
          title="投稿前の動画チェック"
          actions={<Badge tone={vStage === "approved" ? "green" : vStage === "revise" ? "red" : vStage === "waiting" ? "amber" : "blue"}>{videoStageLabel[vStage]}</Badge>}
        >
          <p className="mb-3 text-sm leading-relaxed">
            {vStage === "waiting" && "この案件は投稿前に動画の確認があります。撮影した動画ができたら、投稿に付けるキャプション（文章）と一緒にここから送ってください。まだ投稿はしないでください。"}
            {vStage === "owner_review" && "動画を受け取りました。担当が確認しています。結果はLINEでお知らせします。"}
            {vStage === "shop_review" && "動画を受け取りました。お店に確認をお願いしています。結果はLINEでお知らせします。"}
            {vStage === "revise" && "修正のお願いがありました。下の内容を直して、もう一度送ってください。"}
            {vStage === "approved" && `動画OKです！投稿日（${a.plannedPostDate ? fmtDateLong(a.plannedPostDate) : fmtPostDates(c)}）に投稿をお願いします。`}
          </p>
          {vStage === "revise" && revisionComment(latestVideo(a)) && (
            <p className="mb-3 whitespace-pre-wrap rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-900">{revisionComment(latestVideo(a))}</p>
          )}
          {!closed && vStage !== "approved" && (
            <VideoUploader assignmentId={a.id} token={token} mode={videoStorage()} blob={blobAuth() ? { auth: blobAuth()!, access: blobAccess() } : undefined} label={a.videos?.length ? (vStage === "revise" ? "修正した動画を送る" : "動画を差し替える") : "動画を選んで送る"} initialCaption={latestVideo(a)?.caption} />
          )}
          {(a.videos?.length ?? 0) > 0 && (
            <details className="mt-4" open={vStage !== "approved"}>
              <summary className="cursor-pointer text-xs font-bold text-muted">送った動画（{a.videos!.length}回）</summary>
              <div className="mt-3 space-y-5">
                {[...a.videos!].reverse().map((v, i) => (
                  <VideoView key={v.id} v={v} index={a.videos!.length - 1 - i} />
                ))}
              </div>
            </details>
          )}
        </Card>
      )}

      {confirmed && !closed && showPostReport && (
        <Card
          title="投稿の報告"
          actions={a.postUrl ? <Badge tone="green">報告済み</Badge> : postDue ? <Badge tone="red">未報告</Badge> : undefined}
          className={!a.postUrl && postDue ? "border-rose-300" : undefined}
        >
          {a.postUrl ? (
            <p className="mb-2 text-sm">
              投稿のURL：
              <a href={a.postUrl} target="_blank" rel="noopener" className="break-all text-brand underline">
                {a.postUrl}
              </a>
            </p>
          ) : (
            <p className={`mb-2 text-sm ${postDue ? "font-bold text-rose-700" : ""}`}>
              {a.postDateByCreator
                ? "投稿した日と、投稿のURLを入れて「報告する」を押してください。"
                : "投稿したら、投稿のURLを貼って「報告する」を押してください（お店にも「投稿済み」と伝わります）。公式LINEのトークにURLを送るだけでもOKです。"}
            </p>
          )}
          <form action={savePostUrl.bind(null, token, a.id)} className="flex flex-wrap gap-2 sm:flex-nowrap">
            {a.postDateByCreator && (
              <input type="date" name="postDate" required max={jstDate()} defaultValue={a.plannedPostDate} aria-label="投稿した日" className={`${inputClass} sm:w-44`} />
            )}
            <input
              name="postUrl"
              type="url"
              required={!a.postDateByCreator}
              defaultValue={a.postUrl}
              placeholder="投稿のURL https://www.instagram.com/…"
              aria-label="投稿のURL"
              className={inputClass}
            />
            <SubmitButton size="sm" className="shrink-0">
              {a.postUrl ? "URLを直す" : "報告する"}
            </SubmitButton>
          </form>
        </Card>
      )}

      {confirmed && (
        <Card title="投稿のインサイト" actions={i && (isComplete(i) ? <Badge tone="green">そろいました</Badge> : <Badge tone="red">足りない項目あり</Badge>)}>
          {!closed && (
            <div className="mb-4 rounded-xl bg-mist p-3 text-xs leading-relaxed">
              <p className="font-bold">投稿後しばらくして（月末にお知らせします）、次の画面のスクショを送ってください</p>
              {guidePlatforms.map((p) => (
                <div key={p} className="mt-2">
                  <p className="font-bold text-muted">{platformLabel[p]}</p>
                  <ul className="mt-0.5 list-disc pl-5">
                    {screenshotGuide[p].map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                </div>
              ))}
              <p className="mt-2 font-bold">このページの「スクショを選んで送る」から送ってください。{creator.lineUserId && "（お願いしている投稿が1件だけのときは、公式LINEのトークに送るだけでもOKです）"}</p>
            </div>
          )}
          <ShotUploader assignmentId={a.id} token={token} shots={shots.map((s) => ({ id: s.id, url: `/api/ops/shots/${s.id}?token=${token}` }))} canAnalyze={isAiConfigured()} disabled={closed} />
          {i ? (
            <div className="mt-4">
              <InsightView insight={i} />
              {i.missing.length > 0 && !closed && <p className="mt-2 text-xs text-muted">足りない項目が写っている画面のスクショを追加してください。自動でもう一度読み取ります。</p>}
            </div>
          ) : (
            shots.length > 0 && <p className="mt-3 text-sm text-muted">{isAiConfigured() ? "読み取りが終わるとここに数字が表示されます。" : "画像を受け取りました。担当者が確認します。"}</p>
          )}
        </Card>
      )}
    </div>
    </>
  );
}

/** 撮影日・投稿日の入力のまとまり（色と見出しで見分けやすく） */
function DaySection({ n, tone, title, sub, required, children }: { n?: number; tone: "brand" | "sky"; title: string; sub: string; required?: boolean; children: React.ReactNode }) {
  const c = tone === "brand" ? { box: "border-brand/40 bg-brand/[0.03]", pill: "bg-brand" } : { box: "border-sky-300 bg-sky-50/60", pill: "bg-sky-700" };
  return (
    <section className={`space-y-3 rounded-2xl border-2 p-3 ${c.box}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-3 py-1 text-sm font-extrabold text-white ${c.pill}`}>
          {n === 1 ? "① " : n === 2 ? "② " : ""}
          {title}
        </span>
        <span className="text-sm font-bold">{sub}</span>
        {required && <span className="text-xs font-bold text-brand">必須</span>}
      </div>
      {children}
    </section>
  );
}

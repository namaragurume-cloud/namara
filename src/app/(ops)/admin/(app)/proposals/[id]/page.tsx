import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton, SubmitButton } from "@/components/ops/client";
import { PlanTable } from "@/components/ops/proposal/PlanTable";
import { Badge, ButtonLink, Card, Field, Flash, buttonClass, inputClass } from "@/components/ops/ui";
import { fmtDateLong, fmtDateTime, fmtNum } from "@/lib/ops/dates";
import { db } from "@/lib/ops/db";
import { isEmailConfigured } from "@/lib/ops/email";
import { isLineConfigured, lineShareUrl } from "@/lib/ops/line";
import { MicroPicker } from "@/components/ops/proposal/MicroPicker";
import { ExtrasEditor } from "@/components/ops/proposal/ExtrasEditor";
import { buildPlan, isMicro, lightMicroOf, microReachPerPerson, yen } from "@/lib/ops/proposal";
import { proposalShareMsg, proposalTitle, proposalUrl, proposalValidUntil } from "@/lib/ops/proposal-msg";
import { proposalSettings } from "@/lib/ops/proposal-store";
import { reachEstimates } from "@/lib/ops/reach-store";
import type { Creator } from "@/lib/ops/types";
import { deleteProposal, saveProposalCreators, saveProposalDiscount, saveProposalExtras, saveProposalText, sendProposal } from "../../../actions";

export const metadata = { title: "提案" };

export default async function ProposalPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ flash?: string }> }) {
  const [{ id }, { flash }] = await Promise.all([params, searchParams]);
  const p = await db.get("proposals", id);
  if (!p) notFound();
  const [r, allCreators, settings, reach] = await Promise.all([db.get("restaurants", p.restaurantId), db.list("creators"), proposalSettings(), reachEstimates()]);
  const cMap = new Map(allCreators.map((c) => [c.id, c]));
  const creators = p.creatorIds.map((cid) => cMap.get(cid)).filter((c): c is Creator => Boolean(c));
  const micro = { people: p.microPeople, perPerson: microReachPerPerson(allCreators, reach) };
  const plan = buildPlan(creators, settings, reach, micro, p.discount, p.extras);
  const light = p.text?.lightPlan
    ? buildPlan(creators.filter((c) => p.text!.lightPlan!.creatorIds.includes(c.id)), settings, reach, { ...micro, people: lightMicroOf(p) }, p.discount, p.extras)
    : null;
  const t = p.text;
  const shareText = r ? (await proposalShareMsg(p, r)).text : "";
  const shopLine = isLineConfigured() && Boolean(r?.lineGroupId || r?.lineUserId);
  const shopVia = shopLine ? (r?.lineGroupId ? "公式LINE（お店のグループ）" : "公式LINE") : isEmailConfigured() && r?.email ? "メール" : null;
  const url = proposalUrl(p);
  const active = allCreators.filter((c) => c.active || p.creatorIds.includes(c.id)).sort((a, b) => (b.followers ?? 0) - (a.followers ?? 0));

  return (
    <>
      <Flash text={flash} />
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <Link href="/admin/proposals" className="text-sm text-muted">
            ← 提案
          </Link>
          <h1 className="text-xl font-extrabold md:text-2xl">{proposalTitle(p)}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
            <Link href={`/admin/restaurants/${r?.id}`} className="font-bold hover:text-brand">
              {r?.name}
            </Link>
            {p.campaignId ? <Badge tone="green">案件化済み</Badge> : p.sentAt ? <Badge tone="blue">送付済み {fmtDateTime(p.sentAt)}</Badge> : <Badge>下書き</Badge>}
            有効期限 {fmtDateLong(await proposalValidUntil(p))}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={`/proposal/${p.shareToken}`} target="_blank" variant="dark" size="sm">
            料金表を見る
          </ButtonLink>
          {p.campaignId ? (
            <ButtonLink href={`/admin/campaigns/${p.campaignId}`} variant="outline" size="sm">
              案件を開く
            </ButtonLink>
          ) : (
            <ButtonLink href={`/admin/campaigns/new?restaurant=${p.restaurantId}&proposal=${p.id}`} size="sm">
              この提案で案件をつくる
            </ButtonLink>
          )}
        </div>
      </div>

      {plan.missingPrice.length > 0 && (
        <p className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          料金が未設定の発信者がいます（{plan.missingPrice.map((c) => c.name).join("、")}）。料金表では0円になるので、
          {plan.missingPrice.map((c, i) => (
            <span key={c.id}>
              {i > 0 && "・"}
              <Link href={`/admin/creators/${c.id}`} className="font-bold underline">
                {c.name}
              </Link>
            </span>
          ))}
          のページで設定してください。
        </p>
      )}

      <Card title="飲食店に送る">
        <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded-xl bg-mist p-3 text-xs leading-relaxed">{shareText}</pre>
        <div className="mt-3 flex flex-wrap gap-2">
          {shopVia ? (
            <form action={sendProposal.bind(null, p.id, false)}>
              <SubmitButton confirm={`お店の${shopVia}に提案を送ります。よろしいですか？`}>{p.sentAt ? `${shopVia}で再送` : `${shopVia}で飲食店に送る`}</SubmitButton>
            </form>
          ) : (
            <p className="w-full text-xs text-muted">※ お店が公式LINE未連携（メールも未登録）のため、コピーしてあなたのLINEで送ってください。</p>
          )}
          <CopyButton text={shareText} label="文面をコピー" size="md" />
          <a href={lineShareUrl(shareText)} target="_blank" rel="noopener" className={buttonClass("outline")}>
            自分のLINEで送る
          </a>
          {!p.sentAt && (
            <form action={sendProposal.bind(null, p.id, true)}>
              <SubmitButton variant="outline">送付済みにする</SubmitButton>
            </form>
          )}
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
          提案資料のURL：<span className="break-all">{url}</span>
          <CopyButton text={url} label="URLをコピー" />
        </p>
      </Card>

      <Card title="料金（自動計算）">
        <PlanTable plan={plan} title={light ? "プランA" : "お見積り"} taxRate={settings.taxRate} />
        {light && (
          <div className="mt-6">
            <PlanTable plan={light} title="プランB" taxRate={settings.taxRate} />
            {t?.lightPlan?.reason && <p className="mt-2 text-xs text-muted">{t.lightPlan.reason}</p>}
          </div>
        )}
        <p className="mt-3 text-xs text-muted">料金は各発信者の設定（税別）と「設定」の消費税・固定費から計算しています。予想リーチは集まったインサイトからの推計です{settings.showReach === false ? "（今は「設定」で料金表に載せない設定です）" : "（料金表にも載ります）"}。</p>
      </Card>

      <Card title="別途費用（PR費用とは別にかかる費用）" actions={p.extras?.length ? <Badge tone="blue">{p.extras.length}項目</Badge> : <Badge>なし</Badge>}>
        <form action={saveProposalExtras.bind(null, p.id)} className="space-y-3">
          <p className="text-xs text-muted">例：商品代金 3,000円 × 10名分 ＝ 30,000円。料金表の発信者・ディレクション費の下（割引の上）に入り、消費税もかかります。%引きの対象外です。全部消して保存すると「なし」になります。</p>
          <ExtrasEditor initial={p.extras ?? []} people={plan.creators.length + plan.microPeople} />
          {plan.extras > 0 && (
            <p className="text-xs">
              <b>
                今の別途費用：{light ? "プランA " : ""}
                {yen(plan.extras)}
                {light ? `／プランB ${yen(light.extras)}` : ""}（税別）
              </b>
            </p>
          )}
          <SubmitButton variant="outline" size="sm">
            別途費用を保存
          </SubmitButton>
        </form>
      </Card>

      <Card title="割引" actions={p.discount ? <Badge tone="red">割引あり</Badge> : <Badge>なし</Badge>}>
        <form action={saveProposalDiscount.bind(null, p.id)} className="space-y-3">
          <div className="flex flex-wrap items-end gap-3">
            <Field label="割引のしかた">
              <select name="kind" defaultValue={p.discount?.kind ?? ""} className={inputClass}>
                <option value="">割引なし</option>
                <option value="percent">〇%引き（小計から）</option>
                <option value="yen">〇円引き（税別）</option>
              </select>
            </Field>
            <Field label="割引の数字">
              <input name="value" type="number" min={0} step={1} inputMode="numeric" defaultValue={p.discount?.value} placeholder="例：10 または 20000" className={`${inputClass} w-40`} />
            </Field>
            <Field label="料金表での名前（任意）">
              <input name="label" defaultValue={p.discount?.label} placeholder="お値引き" maxLength={30} className={inputClass} />
            </Field>
          </div>
          <p className="text-xs text-muted">
            割引は税別の小計（別途費用を除く）から引き、そのあとに消費税を計算します。プランBがある場合は、プランBにも同じ割引がかかります（〇円引きは各プランから同じ金額を引きます）。
            {plan.discount > 0 && (
              <b className="ml-1 text-ink">
                今の割引：{light ? "プランA " : ""}−{yen(plan.discount)}
                {light && light.discount > 0 ? `／プランB −${yen(light.discount)}` : ""}（税別）
              </b>
            )}
          </p>
          <SubmitButton variant="outline" size="sm">
            割引を保存
          </SubmitButton>
        </form>
      </Card>

      <Card title="料金表の見出し・プランB">
        <form action={saveProposalText.bind(null, p.id)} className="space-y-3">
          <Field label="タイトル" hint="空欄なら「SNSプロモーション 料金のご案内」">
            <input name="title" defaultValue={t?.title} placeholder={proposalTitle({})} className={inputClass} />
          </Field>
          {(creators.length > 0 || Boolean(p.microPeople)) && (
            <fieldset className="space-y-3 rounded-xl border border-line p-3">
              <label className="flex items-center gap-2 text-sm font-bold">
                <input type="checkbox" name="useLight" defaultChecked={Boolean(t?.lightPlan)} className="accent-[var(--brand)]" />
                プランBも載せる（人数や組み合わせを変えたプラン）
              </label>
              <MicroPicker
                name="lightMicro"
                value={t?.lightPlan ? lightMicroOf(p) : p.microPeople}
                perPerson={micro.perPerson}
                legend="プランBのマイクロインフルエンサー"
                hint=""
              />
              {creators.length > 0 && <p className="text-sm font-bold">プランBに入れる指定アカウント</p>}
              <div className="flex flex-wrap gap-2">
                {creators.map((c) => (
                  <label key={c.id} className="flex items-center gap-1 rounded-lg border border-line px-2 py-1 text-sm">
                    <input type="checkbox" name="lightId" value={c.id} defaultChecked={t?.lightPlan?.creatorIds.includes(c.id)} className="accent-[var(--brand)]" />
                    {c.name}
                  </label>
                ))}
              </div>
              <input name="lightReason" defaultValue={t?.lightPlan?.reason} placeholder="プランBの説明（任意。例：フォロワーの多い2名で、予算を抑えたプランです）" className={`${inputClass} mt-2`} />
            </fieldset>
          )}
          <SubmitButton>保存</SubmitButton>
        </form>
      </Card>

      <Card title="プラン・発信者を変える">
        <form action={saveProposalCreators.bind(null, p.id)} className="space-y-4">
          <MicroPicker value={p.microPeople} perPerson={micro.perPerson} />
          {[
            { title: "指定するアカウント（フォロワー1万人以上）", list: active.filter((c) => !isMicro(c)) },
            { title: "フォロワー1万人未満の発信者を個別に指定する場合", list: active.filter(isMicro) },
          ].map((g, gi) =>
            g.list.length === 0 ? null : (
              <details key={g.title} open={gi === 0 || g.list.some((c) => p.creatorIds.includes(c.id))}>
                <summary className="cursor-pointer text-sm font-bold">{g.title}</summary>
                <div className="mt-2 grid max-h-72 gap-1.5 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
                  {g.list.map((c) => (
                    <label key={c.id} className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-sm has-[:checked]:border-brand has-[:checked]:bg-brand/5">
                      <input type="checkbox" name="creatorId" value={c.id} defaultChecked={p.creatorIds.includes(c.id)} className="size-4 accent-[var(--brand)]" />
                      <b className="min-w-0 flex-1 truncate">{c.name}</b>
                      <span className="num text-xs text-muted">{c.price ? `${fmtNum(c.price)}円` : "料金未設定"}</span>
                    </label>
                  ))}
                </div>
              </details>
            ),
          )}
          <Field label="メモ（お店には見えません）">
            <textarea name="request" rows={2} defaultValue={p.request} className={inputClass} />
          </Field>
          <SubmitButton variant="outline" size="sm">
            プラン・発信者を保存
          </SubmitButton>
        </form>
      </Card>

      <form action={deleteProposal.bind(null, p.id)} className="flex justify-end">
        <SubmitButton variant="danger" size="sm" confirm="この提案を削除します。よろしいですか？">
          この提案を削除
        </SubmitButton>
      </form>
    </>
  );
}

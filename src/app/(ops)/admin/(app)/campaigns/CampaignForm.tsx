import { SlotEditor, SubmitButton } from "@/components/ops/client";
import { DateCalendar } from "@/components/ops/DateCalendar";
import { LocationEditor } from "@/components/ops/LocationEditor";
import { ScheduleFields } from "@/components/ops/ScheduleFields";
import { jstDate } from "@/lib/ops/dates";
import { Field, inputClass } from "@/components/ops/ui";
import type { Campaign, Restaurant } from "@/lib/ops/types";
import { saveCampaign } from "../../actions";

export function CampaignForm({
  c,
  restaurants,
  restaurantId,
  copy,
  proposal,
}: {
  c?: Campaign;
  restaurants: Restaurant[];
  restaurantId?: string;
  /** 過去の案件を下書きにする */
  copy?: Campaign;
  /** 提案から案件をつくる（案件名の下書きと、提案との紐づけ） */
  proposal?: { id: string; title?: string };
}) {
  const v = c ?? copy;
  const shop = restaurants.find((r) => r.id === (c?.restaurantId ?? restaurantId ?? copy?.restaurantId));
  const today = jstDate();
  return (
    <form action={saveCampaign} className="space-y-4">
      {c && <input type="hidden" name="id" value={c.id} />}
      {!c && proposal && <input type="hidden" name="proposalId" value={proposal.id} />}
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="店舗" required>
          <select name="restaurantId" required defaultValue={c?.restaurantId ?? restaurantId ?? copy?.restaurantId ?? ""} className={inputClass}>
            <option value="" disabled>
              選んでください
            </option>
            {restaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="案件名" required hint="例：12月 新メニューPR">
          <input name="title" required defaultValue={v?.title ?? proposal?.title} className={inputClass} />
        </Field>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="店舗の食べログ" hint="空欄なら店舗に登録済みのリンクを使います。入力すると店舗情報にも保存されます">
          <input name="tabelogUrl" type="url" defaultValue={shop?.tabelogUrl} placeholder="https://tabelog.com/..." className={inputClass} />
        </Field>
        <Field label="店舗のInstagram" hint="URL か @アカウント。発信者への依頼と依頼ページに載ります">
          <input name="instagramUrl" defaultValue={shop?.instagramUrl} placeholder="@shop_account" className={inputClass} />
        </Field>
      </div>
      <Field label="PR内容" hint="お店の紹介・食べてほしいメニュー・訴求ポイントなど（発信者に表示されます）">
        <textarea name="description" rows={5} defaultValue={v?.description} className={inputClass} />
      </Field>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="報酬・特典" hint="例：飲食代無料（1名様）＋謝礼 5,000円">
          <textarea name="offer" rows={3} defaultValue={v?.offer} className={inputClass} />
        </Field>
        <Field label="投稿条件" hint="例：リール1本／店舗アカウントをタグ付け／#PR 表記">
          <textarea name="conditions" rows={3} defaultValue={v?.conditions} className={inputClass} />
        </Field>
      </div>
      <Field label="撮影する店舗（複数店舗から選んでもらうとき）" hint="2店舗以上入れると、発信者が回答で撮影する店舗を選びます。同じ時間の人数の上限は店舗ごとに数えます">
        <span className="block">
          <LocationEditor initial={v?.locations ?? []} />
        </span>
      </Field>
      <Field label="撮影日時の決め方" required>
        <span className="block">
          <ScheduleFields
            initialMode={c?.scheduling ?? copy?.scheduling ?? "fixed"}
            flex={c?.flex ?? copy?.flex}
            fixedEditor={
              <>
                <p className="mb-2 text-xs text-muted">
                  発信者は、この中から参加できる日時をすべて選びます（時間がどの日も同じなら、発信者はカレンダーで日付だけを選びます）。「人まで」＝その時間にお店に入れる人数の上限で、同伴者も含めて数えます。
                </p>
                <SlotEditor initial={c?.slots ?? []} />
              </>
            }
            excludeCalendar={<DateCalendar name="flexExclude" mode="multi" initial={c?.flex?.exclude ?? []} today={today} allowPast rangeTool />}
          />
        </span>
      </Field>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="投稿日" required hint="「〇日〜〇日」でまとめて選ぶか、カレンダーで1日ずつタップ（複数選べます）。発信者はこの中から自分の投稿日を選びます。実施済みの案件なら過去の日付も選べます">
          <span className="block">
            <DateCalendar name="postDates" mode="multi" initial={c?.postDates ?? []} today={today} allowPast rangeTool />
          </span>
        </Field>
        <Field label="回答期限" required hint="前日に未回答の人へ自動でリマインドします">
          <input type="date" name="replyDeadline" required defaultValue={c?.replyDeadline} className={inputClass} />
        </Field>
      </div>
      <SubmitButton>{c ? "保存する" : "案件をつくる"}</SubmitButton>
    </form>
  );
}

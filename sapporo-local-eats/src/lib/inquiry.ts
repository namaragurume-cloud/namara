import { z } from "zod";

export const inquiryKinds = ["listing", "partner", "contact"] as const;
export type InquiryKind = (typeof inquiryKinds)[number];

const str = (max: number) => z.string().trim().max(max);

export const inquirySchema = z.object({
  kind: z.enum(inquiryKinds),
  companyName: str(100).optional(),
  storeName: str(100).optional(),
  contactName: str(60).min(1),
  email: z.email().max(200),
  phone: str(30).optional(),
  address: str(200).optional(),
  website: z.union([z.url().max(300), z.literal("")]).optional(),
  groupCapacity: str(10).optional(),
  organization: str(100).optional(),
  orgType: str(30).optional(),
  topic: str(40).optional(),
  message: str(3000).min(1),
  consent: z.literal(true),
  locale: str(10).optional(),
  /** スパム対策の隠しフィールド（人は入力しない） */
  hp: z.string().max(0).optional(),
}).superRefine((v, ctx) => {
  // 掲載希望は店舗情報を必須にする
  if (v.kind === "listing") {
    for (const key of ["storeName", "phone", "address", "groupCapacity"] as const) {
      if (!v[key]) ctx.addIssue({ code: "custom", path: [key], message: "required" });
    }
  }
});

export type InquiryInput = z.infer<typeof inquirySchema>;

export const inquirySubjects: Record<InquiryKind, string> = {
  listing: "【掲載希望】SAPPORO LOCAL EATS",
  partner: "【観光事業者お問い合わせ】SAPPORO LOCAL EATS",
  contact: "【お問い合わせ】SAPPORO LOCAL EATS",
};

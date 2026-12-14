import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { locales } from "../src/i18n/locales.ts";
import { pick } from "../src/lib/l10n.ts";

const load = (l: string) => JSON.parse(readFileSync(new URL(`../messages/${l}.json`, import.meta.url), "utf8"));
function keys(obj: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) => (v && typeof v === "object" ? keys(v as Record<string, unknown>, `${prefix}${k}.`) : [`${prefix}${k}`]));
}

test("all locales have the same message keys as Japanese", () => {
  const base = keys(load("ja")).sort();
  for (const l of locales) {
    const other = keys(load(l)).sort();
    assert.deepEqual(other.filter((k) => !base.includes(k)), [], `${l} has extra keys`);
    assert.deepEqual(base.filter((k) => !other.includes(k)), [], `${l} is missing keys`);
  }
});

test("missing translations fall back and are flagged", () => {
  const text = { ja: "原文", en: "English" };
  assert.deepEqual(pick(text, "ko"), { text: "English", lang: "en", isFallback: true });
  assert.deepEqual(pick(text, "en"), { text: "English", lang: "en", isFallback: false });
  assert.deepEqual(pick({ ja: "原文" }, "zh-TW"), { text: "原文", lang: "ja", isFallback: true });
  assert.equal(pick({ ja: "原文", "zh-CN": "简体" }, "zh-TW").text, "简体");
});

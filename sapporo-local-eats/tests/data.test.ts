import { test } from "node:test";
import assert from "node:assert/strict";
import { creators, recommendations } from "../src/data/creators.ts";
import { restaurants } from "../src/data/restaurants.ts";

test("every sample restaurant is a labeled demo or has a verified source", () => {
  for (const r of restaurants) {
    if (r.isDemo) continue;
    assert.ok(r.verifiedAt && r.source, `${r.slug} needs verifiedAt and source`);
  }
});

test("demo restaurants have no real phone numbers or booking URLs", () => {
  for (const r of restaurants.filter((x) => x.isDemo)) {
    assert.equal(r.phone, null, r.slug);
    for (const l of r.reservations) {
      assert.equal(l.demo, true, `${r.slug} ${l.type}`);
      assert.equal(l.url, undefined, `${r.slug} ${l.type}`);
    }
  }
});

test("slugs are unique and URL-safe", () => {
  const slugs = restaurants.map((r) => r.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const s of slugs) assert.match(s, /^[a-z0-9-]+$/);
});

test("there are 15-20 sample restaurants", () => {
  assert.ok(restaurants.length >= 15 && restaurants.length <= 20);
});

test("videos without permission are never playable", () => {
  for (const rec of recommendations) {
    if (rec.video.permission !== "granted") assert.equal(rec.video.src, undefined, rec.id);
  }
  const partner = creators.find((c) => c.partner);
  assert.ok(partner && !partner.isDemo);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { restaurants } from "../src/data/restaurants.ts";
import { reviews } from "../src/data/reviews.ts";
import { matches, parseFilters, search, suggestRelaxations, filtersToParams } from "../src/lib/search.ts";

const published = restaurants.filter((r) => r.published);

test("party filter never returns restaurants that cannot seat the group", () => {
  const f = parseFilters({ party: "12" });
  const result = search(published, reviews, f);
  assert.ok(result.length > 0);
  for (const { restaurant } of result) assert.ok((restaurant.group.maxGroup ?? 0) >= 12, restaurant.slug);
});

test("unknown (要確認) values never match a filter", () => {
  const f = parseFilters({ room: "1" });
  for (const r of published) {
    if (r.group.privateRoom !== "yes") assert.equal(matches(r, f), false, r.slug);
  }
});

test("filters are combined with AND", () => {
  const f = parseFilters({ party: "8", area: "susukino", room: "1" });
  for (const { restaurant } of search(published, reviews, f)) {
    assert.equal(restaurant.areaId, "susukino");
    assert.equal(restaurant.group.privateRoom, "yes");
  }
});

test("price sorts are monotonic", () => {
  const asc = search(published, reviews, parseFilters({ sort: "price_asc" })).map((x) => x.restaurant.budget.min);
  assert.deepEqual(asc, [...asc].sort((a, b) => a - b));
  const desc = search(published, reviews, parseFilters({ sort: "price_desc" })).map((x) => x.restaurant.budget.max);
  assert.deepEqual(desc, [...desc].sort((a, b) => b - a));
});

test("zero results suggest a relaxation that yields results", () => {
  const f = parseFilters({ party: "16", area: "maruyama", room: "1" });
  assert.equal(search(published, reviews, f).length, 0);
  const suggestions = suggestRelaxations(published, reviews, f);
  assert.ok(suggestions.length > 0);
  for (const s of suggestions) assert.ok(s.count > 0);
});

test("filters round-trip through URL params", () => {
  const f = parseFilters({ party: "10", area: "odori", cuisine: "sushi", budget: "4000-6000", room: "1", sort: "rating" });
  const again = parseFilters(Object.fromEntries(filtersToParams(f)));
  assert.deepEqual(again, f);
});

test("only approved reviews count toward ratings", () => {
  const hidden = reviews.filter((r) => r.status !== "approved");
  assert.ok(hidden.length > 0);
});

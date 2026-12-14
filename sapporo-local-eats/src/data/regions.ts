import type { Region } from "@/lib/types";

/**
 * 対応地域。小樽・函館・旭川などは地域データを追加し active: true にすると、
 * エリア・店舗データを紐づけて展開できる。
 */
export const regions: Region[] = [
  {
    id: "sapporo",
    slug: "sapporo",
    name: { ja: "札幌", en: "Sapporo", ko: "삿포로", "zh-TW": "札幌", "zh-CN": "札幌" },
    center: { lat: 43.0605, lng: 141.3495 },
    zoom: 14,
    active: true,
  },
  {
    id: "otaru",
    slug: "otaru",
    name: { ja: "小樽", en: "Otaru", ko: "오타루", "zh-TW": "小樽", "zh-CN": "小樽" },
    center: { lat: 43.1907, lng: 140.9947 },
    zoom: 14,
    active: false,
  },
  {
    id: "hakodate",
    slug: "hakodate",
    name: { ja: "函館", en: "Hakodate", ko: "하코다테", "zh-TW": "函館", "zh-CN": "函馆" },
    center: { lat: 41.7687, lng: 140.7288 },
    zoom: 14,
    active: false,
  },
  {
    id: "asahikawa",
    slug: "asahikawa",
    name: { ja: "旭川", en: "Asahikawa", ko: "아사히카와", "zh-TW": "旭川", "zh-CN": "旭川" },
    center: { lat: 43.7706, lng: 142.365 },
    zoom: 14,
    active: false,
  },
];

export const activeRegion = regions[0];

"use client";

import type { EventName, EventProps } from "./analytics-events";
import { createLocalStore } from "./local-store";

export type LoggedEvent = { name: EventName; props: EventProps; at: string; path: string };

/** このブラウザで記録したイベント（デモ管理画面のダッシュボードで表示） */
export const eventLog = createLocalStore<LoggedEvent[]>("sle:events:v1", []);

/** 匿名のセッションID（タブを閉じるとリセット）。個人は特定しない */
function sessionId() {
  try {
    let id = sessionStorage.getItem("sle:sid");
    if (!id) {
      id = Math.random().toString(36).slice(2, 10);
      sessionStorage.setItem("sle:sid", id);
    }
    return id;
  } catch {
    return "na";
  }
}

export function track(name: EventName, props: EventProps = {}) {
  if (typeof window === "undefined") return;
  const entry: LoggedEvent = { name, props, at: new Date().toISOString(), path: location.pathname };
  eventLog.update((list) => [entry, ...list].slice(0, 300));
  const body = JSON.stringify({ name, props, path: location.pathname, sid: sessionId(), lang: document.documentElement.lang });
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/events", new Blob([body], { type: "application/json" }));
    } else {
      void fetch("/api/events", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true });
    }
  } catch {
    /* 計測の失敗は画面の動作に影響させない */
  }
}

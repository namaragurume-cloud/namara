"use client";

/**
 * ブラウザ内（localStorage）に保存する小さなストア。
 * useSyncExternalStore で購読でき、同じタブ・別タブの変更にも追従する。
 */
import { useSyncExternalStore } from "react";

type Listener = () => void;

export function createLocalStore<T>(key: string, initial: T) {
  const listeners = new Set<Listener>();
  let cacheRaw: string | null | undefined;
  let cacheValue: T = initial;

  function read(): T {
    if (typeof window === "undefined") return initial;
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      return initial;
    }
    if (raw === cacheRaw) return cacheValue;
    cacheRaw = raw;
    try {
      cacheValue = raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      cacheValue = initial;
    }
    return cacheValue;
  }

  function write(next: T) {
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* 保存できない環境（プライベートモード等）では何もしない */
    }
    listeners.forEach((l) => l());
  }

  function subscribe(l: Listener) {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) l();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", onStorage);
    };
  }

  function useValue(): T {
    return useSyncExternalStore(subscribe, read, () => initial);
  }

  return { read, write, update: (fn: (prev: T) => T) => write(fn(read())), useValue };
}

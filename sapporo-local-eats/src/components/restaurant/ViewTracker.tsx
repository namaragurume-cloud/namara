"use client";

import { useEffect } from "react";
import type { EventName } from "@/lib/analytics-events";
import { track } from "@/lib/analytics-client";

export function ViewTracker({ name, props }: { name: EventName; props: Record<string, string> }) {
  const key = JSON.stringify(props);
  useEffect(() => {
    track(name, JSON.parse(key));
  }, [name, key]);
  return null;
}

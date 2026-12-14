"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import type { LatLng } from "@/lib/types";
import type { MapPoint } from "./MapView";

const MapView = dynamic(() => import("./MapView"), { ssr: false, loading: () => <div className="h-full w-full bg-cream-200" /> });

/** エリアページなどで使う地図。ピンを2回押すと店舗詳細へ移動する */
export function StoreMap({ points, center, slugs }: { points: MapPoint[]; center: LatLng; slugs: Record<string, string> }) {
  const router = useRouter();
  const [active, setActive] = useState<string | null>(null);
  return (
    <MapView
      points={points}
      center={center}
      activeId={active}
      onSelect={(id) => {
        if (active === id) router.push(`/restaurants/${slugs[id]}`);
        else setActive(id);
      }}
    />
  );
}

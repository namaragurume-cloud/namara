"use client";

import dynamic from "next/dynamic";
import type { LatLng } from "@/lib/types";

const MapView = dynamic(() => import("@/components/search/MapView"), { ssr: false, loading: () => <div className="h-full w-full bg-cream-200" /> });

export function MiniMap({ id, position, label }: { id: string; position: LatLng; label: string }) {
  return <MapView points={[{ id, position, label, title: label }]} center={position} activeId={id} zoom={16} showLocate={false} />;
}

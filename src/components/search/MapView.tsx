"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { LocateFixed } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import type { LatLng } from "@/lib/types";

export type MapPoint = { id: string; position: LatLng; label: string; title: string };

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function pinIcon(label: string, active: boolean) {
  return L.divIcon({
    className: `sle-pin${active ? " is-active" : ""}`,
    html: `<span style="position:relative">${escapeHtml(label)}</span>`,
    iconSize: [0, 0],
  });
}

function FitBounds({ points, center }: { points: MapPoint[]; center: LatLng }) {
  const map = useMap();
  const key = points.map((p) => p.id).join(",");
  useEffect(() => {
    if (points.length === 0) {
      map.setView([center.lat, center.lng], 13);
    } else if (points.length === 1) {
      map.setView([points[0].position.lat, points[0].position.lng], 16);
    } else {
      map.fitBounds(L.latLngBounds(points.map((p) => [p.position.lat, p.position.lng] as [number, number])), { padding: [48, 48], maxZoom: 16 });
    }
    // 結果の組み合わせが変わったときだけ表示範囲を合わせる
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return null;
}

function PanToActive({ points, activeId }: { points: MapPoint[]; activeId?: string | null }) {
  const map = useMap();
  useEffect(() => {
    const p = points.find((x) => x.id === activeId);
    if (p && !map.getBounds().pad(-0.15).contains([p.position.lat, p.position.lng])) {
      map.panTo([p.position.lat, p.position.lng]);
    }
  }, [activeId, points, map]);
  return null;
}

function LocateControl() {
  const t = useTranslations("search");
  const map = useMap();
  const [status, setStatus] = useState<"idle" | "loading" | "denied">("idle");
  const [me, setMe] = useState<LatLng | null>(null);
  const meIcon = useMemo(() => L.divIcon({ className: "", html: '<div class="sle-me"></div>', iconSize: [16, 16], iconAnchor: [8, 8] }), []);

  // 位置情報は「現在地を表示」が押されたときだけ取得する（自動では取得しない）
  function locate() {
    if (!navigator.geolocation) return setStatus("denied");
    setStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setMe(p);
        setStatus("idle");
        map.setView([p.lat, p.lng], 15);
      },
      () => setStatus("denied"),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  }

  return (
    <>
      {me ? <Marker position={[me.lat, me.lng]} icon={meIcon} title={t("youAreHere")} /> : null}
      <div className="leaflet-top leaflet-right">
        <div className="leaflet-control flex flex-col items-end gap-2">
          <button type="button" onClick={locate} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13px] font-semibold text-ink shadow-soft ring-1 ring-black/10 hover:bg-cream">
            <LocateFixed size={16} aria-hidden />
            {status === "loading" ? t("locating") : t("locate")}
          </button>
          {status === "denied" ? <p className="max-w-[14rem] rounded-xl bg-white px-3 py-2 text-xs text-ink shadow-soft">{t("locateDenied")}</p> : null}
        </div>
      </div>
    </>
  );
}

export default function MapView({
  points,
  center,
  activeId,
  onSelect,
  className,
  zoom = 14,
  showLocate = true,
}: {
  points: MapPoint[];
  center: LatLng;
  activeId?: string | null;
  onSelect?: (id: string) => void;
  className?: string;
  zoom?: number;
  showLocate?: boolean;
}) {
  return (
    <MapContainer center={[center.lat, center.lng]} zoom={zoom} scrollWheelZoom className={className} style={{ height: "100%", width: "100%" }}>
      <TileLayer
        attribution={process.env.NEXT_PUBLIC_SLE_MAP_ATTRIBUTION || '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'}
        url={process.env.NEXT_PUBLIC_SLE_MAP_TILE_URL || "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"}
        maxZoom={19}
      />
      {points.map((p) => (
        <Marker
          key={p.id}
          position={[p.position.lat, p.position.lng]}
          icon={pinIcon(p.label, p.id === activeId)}
          title={p.title}
          alt={p.title}
          keyboard
          zIndexOffset={p.id === activeId ? 1000 : 0}
          eventHandlers={{ click: () => onSelect?.(p.id), keypress: () => onSelect?.(p.id) }}
        />
      ))}
      <FitBounds points={points} center={center} />
      <PanToActive points={points} activeId={activeId} />
      {showLocate ? <LocateControl /> : null}
    </MapContainer>
  );
}

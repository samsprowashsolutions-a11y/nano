import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PRODUCTS } from "@/lib/content";
import { ENV_LIMITS, GENERIC_LIMIT, envHolds } from "@/lib/env-limits";
import { getBomObservation } from "@/lib/server/bom";
import { DEFAULT_FENCE } from "@/lib/gps";
import { cn } from "@/lib/utils";

export function ClimaScanBom({
  lat,
  lng,
  onFill,
  product,
}: {
  lat?: number;
  lng?: number;
  onFill?: (line: string) => void;
  /** Product id or name. When omitted, the card shows its own product picker. */
  product?: string;
}) {
  const [picked, setPicked] = useState("");
  const want = product ?? picked;
  const prod = PRODUCTS.find((p) => p.id === want || p.name === want);
  const limit = (prod && ENV_LIMITS[prod.id]) || GENERIC_LIMIT;
  const q = useQuery({
    queryKey: ["bom", lat, lng],
    queryFn: () =>
      getBomObservation({
        data: {
          lat: lat ?? DEFAULT_FENCE.lat,
          lng: lng ?? DEFAULT_FENCE.lng,
        },
      }),
    staleTime: 5 * 60_000,
  });
  const o = q.data;
  const holdWhy = o ? envHolds(limit, o) : [];
  const hold = holdWhy.length > 0;

  return (
    <div className={cn("rounded-2xl border-2 p-4", hold ? "need-do" : "border-[#166534] bg-[#ecfdf3]")}>
      <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#8a6a18]">
        ClimaScan™ · Bureau of Meteorology
      </p>
      {product === undefined ? (
        <select
          aria-label="Product for the weather check"
          className="mt-2 w-full rounded-lg border-2 border-[#d4af37] bg-white p-2 text-base"
          value={picked}
          onChange={(e) => setPicked(e.target.value)}
        >
          <option value="">Product (generic window)</option>
          {PRODUCTS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      ) : null}
      {q.isLoading ? <p className="mt-2 text-lg font-bold text-[#0c1f4a]">Reading BOM…</p> : null}
      {o ? (
        <>
          <p className="mt-1 font-display text-3xl text-[#0c1f4a]">
            {o.tempC != null ? `${o.tempC.toFixed(1)}°C` : "—"}{" "}
            <span className="text-xl">{o.humidity != null ? `RH ${o.humidity}%` : ""}</span>
          </p>
          <p className="mt-1 text-base font-semibold text-[#122038]">
            {o.station}
            {o.bomId ? ` · ${o.bomId}` : ""} · {o.condition}
          </p>
          <p className="text-sm text-[#3d4a63]">
            {o.windKmh != null ? `Wind ${o.windKmh} km/h ${o.windDir ?? ""} · ` : ""}
            {o.rainMm != null ? `Rain ${o.rainMm} mm · ` : ""}
            {o.source}
          </p>
          {hold ? (
            <ul className="mt-2 text-base font-bold text-[#9a3412]">
              {holdWhy.map((w) => (
                <li key={w}>HOLD · {w}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-base font-bold text-[#166534]">
              Inside {prod ? `${prod.name} (${limit.source})` : "the generic"} window: {limit.tempMin}–{limit.tempMax}°C {limit.tempOf}
              {limit.rhMin != null || limit.rhMax != null
                ? ` · RH ${limit.rhMin != null ? `${limit.rhMin}–` : "≤ "}${limit.rhMax ?? "—"}%`
                : ""}
              .
            </p>
          )}
          <p className="mt-1 text-sm text-[#3d4a63]">{limit.extra}</p>
          {onFill ? (
            <button type="button" className="crew-btn crew-btn-gold mt-3" onClick={() => onFill(o.line)}>
              Put this on ClimaScan
            </button>
          ) : null}
          <p className="mt-2 text-xs text-[#3d4a63]">
            Attribution: Bureau of Meteorology. Not a pass by itself — crew still says pass or hold. Pending review.
          </p>
        </>
      ) : null}
    </div>
  );
}

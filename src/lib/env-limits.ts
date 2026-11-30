/**
 * Application windows per product, taken from the Nanoman TDS (nanoman.com.au/data-sheets,
 * cross-checked 27 Nov 2026). Where a sheet states two windows, the stricter one is used.
 * Products with no window here fall back to the generic 5–35°C / RH ≤ 90% check.
 */
export type EnvLimit = {
  tempMin: number;
  tempMax: number;
  rhMin: number | null;
  rhMax: number | null;
  /** What the temperature limit applies to on the TDS. */
  tempOf: "air" | "air and surface" | "substrate";
  source: string;
  extra: string;
};

export const ENV_LIMITS: Record<string, EnvLimit> = {
  "ag-porous": {
    tempMin: 5,
    tempMax: 33,
    rhMin: 30,
    rhMax: 80,
    tempOf: "air",
    source: "TDS-41a v0.7",
    extra: "Surface absolutely dry and stays dry ≥ 5 h after completion. Never in rain. New concrete ≥ 14 days or Schmidt 2500–3000 psi.",
  },
  "ag-nonporous": {
    tempMin: 5,
    tempMax: 30,
    rhMin: 30,
    rhMax: 80,
    tempOf: "substrate",
    source: "TDS-42a v0.3",
    extra: "Limit is substrate temperature — confirm with the IR thermometer. Avoid direct sun. Never in rain.",
  },
  "glass-ceramic": {
    tempMin: 7.22,
    tempMax: 35,
    rhMin: null,
    rhMax: 90,
    tempOf: "air and surface",
    source: "TDS-03a v0.2",
    extra: "External: no rain within 12–24 h. Pre-Cleaner first.",
  },
  "stone-brick": {
    tempMin: 7.22,
    tempMax: 35,
    rhMin: null,
    rhMax: null,
    tempOf: "air and surface",
    source: "TDS-10a v0.5",
    extra: "No rain or rain expected within 12–24 h. No rain or foot traffic for 6 h after; keep dry 24 h. Shade preferred.",
  },
  chrome: {
    tempMin: 5,
    tempMax: 35,
    rhMin: null,
    rhMax: 90,
    tempOf: "air and surface",
    source: "TDS-04a v0.1",
    extra: "Shade, not on hot metal. External: no rain within 12–24 h.",
  },
};

export const GENERIC_LIMIT: EnvLimit = {
  tempMin: 5,
  tempMax: 35,
  rhMin: null,
  rhMax: 90,
  tempOf: "air",
  source: "generic window",
  extra: "No product window on file — confirm the TDS for this product.",
};

export function envHolds(
  limit: EnvLimit,
  obs: { tempC: number | null; humidity: number | null; rainMm: number | null },
): string[] {
  const why: string[] = [];
  if (obs.tempC != null && (obs.tempC < limit.tempMin || obs.tempC > limit.tempMax))
    why.push(`Temperature outside ${limit.tempMin}–${limit.tempMax}°C (${limit.source}).`);
  if (obs.humidity != null && limit.rhMax != null && obs.humidity > limit.rhMax)
    why.push(`Humidity above ${limit.rhMax}% (${limit.source}).`);
  if (obs.humidity != null && limit.rhMin != null && obs.humidity < limit.rhMin)
    why.push(`Humidity below ${limit.rhMin}% (${limit.source}).`);
  if (obs.rainMm != null && obs.rainMm > 0) why.push("Rain recorded.");
  return why;
}

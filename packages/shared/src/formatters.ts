export const DEFAULT_TIMEZONE = "Asia/Manila" as const;
export const DEFAULT_CURRENCY = "PHP" as const;

/**
 * Formats pace in seconds per kilometer as "M:SS /km".
 */
export function formatPace(secondsPerKm: number | null | undefined, includeUnit = true): string {
  if (secondsPerKm == null || !Number.isFinite(secondsPerKm) || secondsPerKm <= 0) {
    return includeUnit ? "--:-- /km" : "--:--";
  }
  const rounded = Math.round(secondsPerKm);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  const formatted = `${mins}:${secs.toString().padStart(2, "0")}`;
  return includeUnit ? `${formatted} /km` : formatted;
}

/**
 * Formats distance in meters as kilometers with 2 decimal places (e.g., "21.12 km").
 */
export function formatDistance(meters: number | null | undefined, includeUnit = true): string {
  if (meters == null || !Number.isFinite(meters) || meters < 0) {
    return includeUnit ? "0.00 km" : "0.00";
  }
  const km = meters / 1000;
  const value = km.toFixed(2);
  return includeUnit ? `${value} km` : value;
}

/**
 * Formats elapsed duration in seconds as "H:MM:SS" or "MM:SS".
 */
export function formatDuration(totalSeconds: number | null | undefined): string {
  if (totalSeconds == null || !Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return "00:00";
  }
  const secs = Math.floor(totalSeconds);
  const hours = Math.floor(secs / 3600);
  const minutes = Math.floor((secs % 3600) / 60);
  const remainingSecs = secs % 60;
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, "0")}:${remainingSecs
      .toString()
      .padStart(2, "0")}`;
  }
  return `${minutes.toString().padStart(2, "0")}:${remainingSecs.toString().padStart(2, "0")}`;
}

/**
 * Formats elevation gain in meters (e.g., "+186 m").
 */
export function formatElevation(meters: number | null | undefined): string {
  if (meters == null || !Number.isFinite(meters)) {
    return "+0 m";
  }
  const rounded = Math.round(meters);
  return `${rounded >= 0 ? "+" : ""}${rounded} m`;
}

/**
 * Formats a numeric or DECIMAL string amount in Philippine Pesos (₱) by default.
 */
export function formatPHP(amount: number | string, currency = DEFAULT_CURRENCY): string {
  const numeric = typeof amount === "string" ? Number.parseFloat(amount) : amount;
  if (!Number.isFinite(numeric)) {
    return currency === "PHP" ? "₱0.00" : `${currency} 0.00`;
  }
  const formatted = numeric.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return currency === "PHP" ? `₱${formatted}` : `${currency} ${formatted}`;
}

/**
 * Formats a Date or ISO string in Asia/Manila (UTC+8).
 */
export function formatManilaDate(input: Date | string, includeTime = false): string {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const options: Intl.DateTimeFormatOptions = {
    timeZone: DEFAULT_TIMEZONE,
    year: "numeric",
    month: "short",
    day: "numeric",
    ...(includeTime
      ? {
          hour: "numeric",
          minute: "2-digit",
          hour12: true
        }
      : {})
  };
  return new Intl.DateTimeFormat("en-PH", options).format(date);
}

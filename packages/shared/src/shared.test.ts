import { describe, expect, it } from "vitest";
import {
  ATECH_COLORS,
  ATECH_TYPOGRAPHY,
  errorResponse,
  formatDistance,
  formatDuration,
  formatElevation,
  formatManilaDate,
  formatPHP,
  formatPace,
  okResponse
} from "./index.js";

describe("ATECH Design Tokens", () => {
  it("uses elevated deep slate dark background rather than pure black", () => {
    expect(ATECH_COLORS.dark.background).toBe("#0F172A");
    expect(ATECH_COLORS.dark.surface).toBe("#1E293B");
    expect(ATECH_COLORS.dark.emerald).toBe("#10B981");
    expect(ATECH_COLORS.dark.cyan).toBe("#06B6D4");
    expect(ATECH_COLORS.dark.amber).toBe("#F59E0B");
    expect(ATECH_COLORS.dark.sos).toBe("#F43F5E");
    expect(ATECH_TYPOGRAPHY.tabularNumsNative.fontVariant).toEqual(["tabular-nums"]);
  });
});

describe("Telemetry & Localization Formatters", () => {
  it("formats pace in min:sec per km", () => {
    expect(formatPace(324)).toBe("5:24 /km");
    expect(formatPace(305, false)).toBe("5:05");
    expect(formatPace(0)).toBe("--:-- /km");
  });

  it("formats distance in km with two decimals", () => {
    expect(formatDistance(21120)).toBe("21.12 km");
    expect(formatDistance(5000, false)).toBe("5.00");
  });

  it("formats duration with hours when >= 3600s", () => {
    expect(formatDuration(4632)).toBe("1:17:12");
    expect(formatDuration(1505)).toBe("25:05");
  });

  it("formats elevation gain", () => {
    expect(formatElevation(186.4)).toBe("+186 m");
    expect(formatElevation(-12)).toBe("-12 m");
  });

  it("formats PHP currency with two decimals", () => {
    expect(formatPHP(1499.5)).toBe("₱1,499.50");
    expect(formatPHP("599.00")).toBe("₱599.00");
  });

  it("formats dates in Asia/Manila timezone", () => {
    const formatted = formatManilaDate("2026-12-26T00:00:00.000Z", true);
    expect(formatted).toContain("2026");
    expect(formatted).toContain("8:00");
  });
});

describe("API Response Envelope", () => {
  it("builds standard success and error envelopes", () => {
    const ok = okResponse({ id: "run-1" }, { total: 1 });
    expect(ok).toEqual({
      success: true,
      data: { id: "run-1" },
      meta: { total: 1 },
      error: null
    });

    const err = errorResponse("NOT_FOUND", "Activity not found");
    expect(err).toEqual({
      success: false,
      data: null,
      meta: null,
      error: { code: "NOT_FOUND", message: "Activity not found" }
    });
  });
});

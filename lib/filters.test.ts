import { describe, it, expect } from "vitest";
import {
  applyFilters,
  filtersToParams,
  parseFilters,
  presetRange,
  EMPTY_FILTERS,
} from "@/lib/filters";

describe("parseFilters", () => {
  it("defaults stale to false when absent", () => {
    expect(parseFilters({}).stale).toBe(false);
  });

  it("reads stale=1 as true", () => {
    expect(parseFilters({ stale: "1" }).stale).toBe(true);
  });

  it("defaults qNot to false, and reads qnot=1 as true", () => {
    expect(parseFilters({ q: "api" }).qNot).toBe(false);
    expect(parseFilters({ q: "api", qnot: "1" }).qNot).toBe(true);
  });

  it("treats any other stale value as false", () => {
    expect(parseFilters({ stale: "true" }).stale).toBe(false);
    expect(parseFilters({ stale: "0" }).stale).toBe(false);
  });
});

describe("filtersToParams", () => {
  it("omits stale when false", () => {
    expect(filtersToParams(EMPTY_FILTERS).stale).toBeUndefined();
  });

  it("serializes stale to '1' when true", () => {
    expect(filtersToParams({ ...EMPTY_FILTERS, stale: true }).stale).toBe("1");
  });

  it("round-trips the dashboard 'needs an update' link", () => {
    // The dashboard links to /items?owner=<id>&stale=1; parsing then
    // re-serializing must preserve both filters.
    const parsed = parseFilters({ owner: "u1", stale: "1" });
    expect(filtersToParams(parsed)).toEqual({ owner: "u1", stale: "1" });
  });

  it("serializes qnot only alongside a query", () => {
    expect(filtersToParams({ ...EMPTY_FILTERS, q: "api", qNot: true })).toEqual({
      q: "api",
      qnot: "1",
    });
    // qNot without a query is meaningless, so it must not leak into the URL.
    expect(filtersToParams({ ...EMPTY_FILTERS, qNot: true })).toEqual({});
  });
});

describe("applyFilters", () => {
  // Records the calls a real PostgREST builder would receive.
  function recorder() {
    const calls: Array<[string, ...unknown[]]> = [];
    const q = new Proxy(
      {},
      {
        get(_t, method: string) {
          return (...args: unknown[]) => {
            calls.push([method, ...args]);
            return q;
          };
        },
      },
    );
    return { q, calls };
  }

  it("bounds last_activity_at by the stale cutoff (strict <) when stale is set", () => {
    const { q, calls } = recorder();
    applyFilters(q as never, { ...EMPTY_FILTERS, stale: true });
    const lt = calls.find((c) => c[0] === "lt");
    expect(lt?.[1]).toBe("last_activity_at");
    // Cutoff is a recent ISO timestamp; equivalence with isStale is covered in stale.test.ts.
    expect(typeof lt?.[2]).toBe("string");
    expect(Number.isNaN(Date.parse(lt?.[2] as string))).toBe(false);
  });

  it("does not touch last_activity_at when stale is unset", () => {
    const { q, calls } = recorder();
    applyFilters(q as never, EMPTY_FILTERS);
    expect(calls.some((c) => c[0] === "lt")).toBe(false);
  });

  it("uses ilike (contains) for a plain query", () => {
    const { q, calls } = recorder();
    applyFilters(q as never, { ...EMPTY_FILTERS, q: "api" });
    expect(calls.find((c) => c[0] === "ilike")).toEqual([
      "ilike",
      "description",
      "%api%",
    ]);
    expect(calls.some((c) => c[0] === "not")).toBe(false);
  });

  it("negates via not(...ilike) when qNot is set", () => {
    const { q, calls } = recorder();
    applyFilters(q as never, { ...EMPTY_FILTERS, q: "api", qNot: true });
    expect(calls.find((c) => c[0] === "not")).toEqual([
      "not",
      "description",
      "ilike",
      "%api%",
    ]);
    expect(calls.some((c) => c[0] === "ilike")).toBe(false);
  });
});

describe("presetRange", () => {
  const now = Date.UTC(2026, 6, 17); // 2026-07-17

  it("looks back for a negative offset, ending today", () => {
    expect(presetRange(-30, now)).toEqual({ from: "2026-06-17", to: "2026-07-17" });
  });

  it("looks ahead for a positive offset, starting today", () => {
    expect(presetRange(30, now)).toEqual({ from: "2026-07-17", to: "2026-08-16" });
  });
});

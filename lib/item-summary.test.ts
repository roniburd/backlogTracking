import { describe, expect, it } from "vitest";

import { buildItemSummary } from "@/lib/item-summary";

const maps = {
  statusMap: { s1: "In progress" },
  profileMap: { p1: "Ada Lovelace", p2: "Alan Turing" },
};

describe("buildItemSummary", () => {
  it("resolves a fully-populated item into ordered display rows", () => {
    const rows = buildItemSummary(
      {
        status_id: "s1",
        pm_owner: "p1",
        tech_lead_owner: "p2",
        sdm_owner: null,
        target_date: "2026-08-15",
        date_type: "ECD",
        stack_rank: 3,
        labelNames: ["backend", "urgent"],
      },
      maps,
    );

    // Order is part of the spec — the summary reads top-to-bottom.
    expect(rows.map((r) => r.label)).toEqual([
      "Status",
      "PM",
      "Tech Lead",
      "SDM",
      "Target date",
      "Labels",
      "Stack rank",
    ]);

    expect(rows).toContainEqual({ label: "Status", value: "In progress" });
    expect(rows).toContainEqual({ label: "PM", value: "Ada Lovelace" });
    expect(rows).toContainEqual({ label: "Tech Lead", value: "Alan Turing" });
    expect(rows).toContainEqual({ label: "SDM", value: "Unassigned" });
    expect(rows).toContainEqual({ label: "Labels", value: "backend, urgent" });
    expect(rows).toContainEqual({ label: "Stack rank", value: "3" });

    // Date is locale-formatted; assert the stable parts (year + date-type tag).
    const date = rows.find((r) => r.label === "Target date")!.value;
    expect(date).toContain("2026");
    expect(date).toContain("(ECD)");
  });

  it("falls back gracefully for an empty item", () => {
    const rows = buildItemSummary(
      {
        status_id: null,
        pm_owner: null,
        tech_lead_owner: null,
        sdm_owner: null,
        target_date: null,
        date_type: null,
        stack_rank: null,
        labelNames: [],
      },
      maps,
    );

    expect(rows).toContainEqual({ label: "Status", value: "No status" });
    expect(rows).toContainEqual({ label: "PM", value: "Unassigned" });
    expect(rows).toContainEqual({ label: "Target date", value: "—" });
    expect(rows).toContainEqual({ label: "Labels", value: "None" });
    expect(rows).toContainEqual({ label: "Stack rank", value: "—" });
  });

  it("shows a bare date with no date-type suffix", () => {
    const rows = buildItemSummary(
      {
        status_id: null,
        pm_owner: null,
        tech_lead_owner: null,
        sdm_owner: null,
        target_date: "2026-01-09",
        date_type: null,
        stack_rank: null,
        labelNames: [],
      },
      maps,
    );
    const date = rows.find((r) => r.label === "Target date")!.value;
    expect(date).toContain("2026");
    expect(date).not.toContain("(");
  });
});

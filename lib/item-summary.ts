/**
 * Pure derivation of the read-only work-item summary shown on the item detail
 * page before the user switches into edit mode. Kept out of the React layer so
 * the display logic (label resolution, fallbacks, ordering) is unit-testable in
 * the node test env (per vitest.config.ts / docs/ARCHITECTURE.md).
 */

export type ItemSummaryInput = {
  status_id: string | null;
  pm_owner: string | null;
  tech_lead_owner: string | null;
  sdm_owner: string | null;
  target_date: string | null;
  date_type: string | null;
  stack_rank: number | null;
  labelIds: string[];
};

export type SummaryMaps = {
  statusMap: Record<string, string>;
  profileMap: Record<string, string>;
  labelMap: Record<string, string>;
};

export type SummaryRow = { label: string; value: string };

function fmtDate(d: string): string {
  return new Date(d + "T00:00:00").toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** "Aug 15, 2026 (ECD)" — or "—" when no target date is set. */
export function formatTargetDate(
  targetDate: string | null,
  dateType: string | null,
): string {
  if (!targetDate) return "—";
  const base = fmtDate(targetDate);
  return dateType ? `${base} (${dateType})` : base;
}

function ownerName(
  id: string | null,
  profileMap: Record<string, string>,
): string {
  if (!id) return "Unassigned";
  return profileMap[id] ?? "Unknown";
}

/** Ordered rows for the summary definition list. Order is part of the contract. */
export function buildItemSummary(
  item: ItemSummaryInput,
  maps: SummaryMaps,
): SummaryRow[] {
  return [
    {
      label: "Status",
      value: item.status_id
        ? (maps.statusMap[item.status_id] ?? "Unknown")
        : "No status",
    },
    { label: "PM", value: ownerName(item.pm_owner, maps.profileMap) },
    {
      label: "Tech Lead",
      value: ownerName(item.tech_lead_owner, maps.profileMap),
    },
    { label: "SDM", value: ownerName(item.sdm_owner, maps.profileMap) },
    {
      label: "Target date",
      value: formatTargetDate(item.target_date, item.date_type),
    },
    {
      label: "Labels",
      value: (() => {
        // Resolve ids to names here so orphaned labels (a label deleted while
        // still referenced) are dropped rather than rendered blank.
        const names = item.labelIds
          .map((id) => maps.labelMap[id])
          .filter((n): n is string => Boolean(n));
        return names.length ? names.join(", ") : "None";
      })(),
    },
    {
      label: "Stack rank",
      value: item.stack_rank === null ? "—" : String(item.stack_rank),
    },
  ];
}

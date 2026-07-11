import type { SummaryRow } from "@/lib/item-summary";

/**
 * Read-only view of a work item shown when you land on the detail page. The
 * point of the detail page is reading the item and adding updates in comments;
 * editing is one click away via the panel's Edit toggle.
 */
export function ItemSummary({
  description,
  rows,
}: {
  description: string;
  rows: SummaryRow[];
}) {
  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <h3 className="text-xs font-medium text-muted-foreground">
          Description
        </h3>
        <p className="text-sm whitespace-pre-wrap">{description}</p>
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
        {rows.map((r) => (
          <div key={r.label} className="space-y-0.5">
            <dt className="text-xs text-muted-foreground">{r.label}</dt>
            <dd className="text-sm">{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

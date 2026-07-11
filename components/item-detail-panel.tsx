"use client";

import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { WorkItemForm, type WorkItemDefaults } from "@/components/work-item-form";
import type { ActionState } from "@/lib/actions/work-items";
import type { Label as LabelRow, Profile, Status } from "@/lib/db";

/**
 * The detail-page panel. Defaults to the read-only summary and swaps in place
 * into the full edit form when you click Edit — mirroring the inline edit feel
 * of the table view. A successful save redirects back to this page (see
 * updateWorkItem), which re-mounts the panel in its default summary state.
 */
export function ItemDetailPanel({
  summary,
  statuses,
  profiles,
  labels,
  defaults,
  action,
  deleteAction,
}: {
  summary: ReactNode;
  statuses: Status[];
  profiles: Profile[];
  labels: LabelRow[];
  defaults: WorkItemDefaults;
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  deleteAction: () => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);

  return (
    <div className="space-y-5 rounded-lg border p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">
          {editing ? "Edit details" : "Details"}
        </h2>
        {editing ? (
          <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
            Cancel
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
            Edit
          </Button>
        )}
      </div>

      {editing ? (
        <>
          <WorkItemForm
            action={action}
            statuses={statuses}
            profiles={profiles}
            labels={labels}
            defaults={defaults}
            submitLabel="Save changes"
          />
          <div className="border-t pt-4">
            <form action={deleteAction}>
              <Button type="submit" variant="destructive" size="sm">
                Delete item
              </Button>
            </form>
          </div>
        </>
      ) : (
        summary
      )}
    </div>
  );
}

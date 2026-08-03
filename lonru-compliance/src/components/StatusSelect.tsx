"use client";

import { useState, useTransition } from "react";
import { updateStatus } from "@/app/actions";
import type { AssessmentStatus } from "@/lib/types";

const STATUSES: AssessmentStatus[] = [
  "Draft",
  "Completed",
  "Report Sent",
  "Follow-up Booked",
];

export default function StatusSelect({
  assessmentId,
  status,
  disabled,
}: {
  assessmentId: string;
  status: AssessmentStatus;
  disabled?: boolean;
}) {
  const [value, setValue] = useState(status);
  const [pending, startTransition] = useTransition();

  return (
    <select
      value={value}
      disabled={disabled || pending}
      onChange={(e) => {
        const next = e.target.value as AssessmentStatus;
        setValue(next);
        startTransition(() => {
          void updateStatus(assessmentId, next);
        });
      }}
      className="rounded border border-black/15 bg-white px-2 py-1 text-sm disabled:opacity-50"
    >
      {STATUSES.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}

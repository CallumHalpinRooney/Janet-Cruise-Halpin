"use client";

import { useState, useTransition } from "react";
import { saveClosingNote } from "@/app/actions";

export default function ClosingNoteEditor({
  assessmentId,
  initialNote,
}: {
  assessmentId: string;
  initialNote: string;
}) {
  const [note, setNote] = useState(initialNote);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <div className="mt-2">
      <textarea
        rows={6}
        value={note}
        onChange={(e) => {
          setNote(e.target.value);
          setSaved(false);
        }}
        className="w-full rounded border border-black/15 bg-white p-3 text-sm leading-relaxed outline-none focus:border-brand"
      />
      <div className="no-print mt-2 flex items-center gap-3">
        <button
          onClick={() =>
            startTransition(async () => {
              await saveClosingNote(assessmentId, note);
              setSaved(true);
            })
          }
          disabled={pending}
          className="rounded bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save closing note"}
        </button>
        {saved && <span className="text-sm text-risk-low">Saved</span>}
        <span className="text-xs text-muted">
          Add pricing or contact details here — it appears at the end of the PDF.
        </span>
      </div>
    </div>
  );
}

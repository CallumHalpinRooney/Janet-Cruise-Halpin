"use client";

import type { AnswerValue, Question } from "@/lib/types";

const YESNO = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "unsure", label: "Not sure" },
];

export default function QuestionField({
  question,
  value,
  onChange,
}: {
  question: Question;
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
}) {
  const choices =
    question.type === "yesno"
      ? [...YESNO, ...(question.allowNa ? [{ value: "na", label: "N/A" }] : [])]
      : [
          ...(question.options ?? []).map((o) => ({ value: o, label: o })),
          ...(question.allowNa ? [{ value: "na", label: "Not applicable" }] : []),
        ];

  const selected = Array.isArray(value) ? value : [];

  return (
    <fieldset>
      <legend className="text-sm font-medium">{question.text}</legend>
      {question.help && (
        <p className="mt-1 text-xs text-muted">{question.help}</p>
      )}

      {question.type === "text" && (
        <textarea
          rows={3}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value)}
          className="mt-2 w-full rounded border border-black/15 px-3 py-2 text-base outline-none focus:border-brand"
        />
      )}

      {question.type === "multi" && (
        <div className="mt-2 flex flex-wrap gap-2">
          {choices.map((c) => {
            const on = selected.includes(c.value);
            return (
              <button
                key={c.value}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  onChange(
                    on
                      ? selected.filter((v) => v !== c.value)
                      : [...selected, c.value],
                  )
                }
                className={`rounded-full border px-3 py-1.5 text-sm ${
                  on
                    ? "border-brand bg-brand text-white"
                    : "border-black/15 hover:border-brand"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      )}

      {(question.type === "yesno" || question.type === "select") && (
        <div className="mt-2 flex flex-wrap gap-2">
          {choices.map((c) => {
            const on = value === c.value;
            return (
              <button
                key={c.value}
                type="button"
                aria-pressed={on}
                onClick={() => onChange(on ? null : c.value)}
                className={`rounded-full border px-3 py-1.5 text-sm ${
                  on
                    ? "border-brand bg-brand text-white"
                    : "border-black/15 hover:border-brand"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      )}
    </fieldset>
  );
}

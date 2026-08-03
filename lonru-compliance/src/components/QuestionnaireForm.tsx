"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { questionnaire } from "@/config/questionnaire";
import { saveAnswers, completeAssessment } from "@/app/actions";
import QuestionField from "@/components/QuestionField";
import type { Answers, AnswerValue } from "@/lib/types";

const AUTOSAVE_DELAY_MS = 700;

type SaveState = "idle" | "saving" | "saved" | "error";

function isAnswered(value: AnswerValue | undefined) {
  if (value === undefined || value === null || value === "") return false;
  return Array.isArray(value) ? value.length > 0 : true;
}

export default function QuestionnaireForm({
  assessmentId,
  businessName,
  initialAnswers,
}: {
  assessmentId: string;
  businessName: string;
  initialAnswers: Answers;
}) {
  const [answers, setAnswers] = useState<Answers>(initialAnswers);
  const [activeIndex, setActiveIndex] = useState(0);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [submitting, setSubmitting] = useState(false);
  const pending = useRef<Answers | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(async () => {
    if (!pending.current) return;
    const payload = pending.current;
    pending.current = null;
    setSaveState("saving");
    try {
      await saveAnswers(assessmentId, payload);
      setSaveState("saved");
    } catch {
      pending.current = payload;
      setSaveState("error");
    }
  }, [assessmentId]);

  const setAnswer = useCallback(
    (questionId: string, value: AnswerValue) => {
      setAnswers((prev) => {
        const next = { ...prev, [questionId]: value };
        pending.current = next;
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => void flush(), AUTOSAVE_DELAY_MS);
        return next;
      });
    },
    [flush],
  );

  // Last-resort save if the tab closes before the debounce fires.
  useEffect(() => {
    const onHide = () => {
      if (pending.current) void flush();
    };
    window.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onHide);
    };
  }, [flush]);

  const totals = useMemo(() => {
    const perCategory = questionnaire.categories.map((c) => {
      const total = c.questions.length;
      const done = c.questions.filter((q) => isAnswered(answers[q.id])).length;
      return { id: c.id, total, done };
    });
    const total = perCategory.reduce((a, c) => a + c.total, 0);
    const done = perCategory.reduce((a, c) => a + c.done, 0);
    return { perCategory, total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  }, [answers]);

  const category = questionnaire.categories[activeIndex];
  const isLast = activeIndex === questionnaire.categories.length - 1;

  async function onComplete() {
    setSubmitting(true);
    if (timer.current) clearTimeout(timer.current);
    await flush();
    try {
      await completeAssessment(assessmentId);
    } catch (e) {
      // redirect() throws by design; anything else is a real failure.
      if (e instanceof Error && e.message.includes("NEXT_REDIRECT")) throw e;
      setSubmitting(false);
      throw e;
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold text-brand">{businessName}</h1>
          <p className="text-sm text-muted">Questionnaire data entry</p>
        </div>
        <p
          className={`text-sm ${saveState === "error" ? "text-risk-high" : "text-muted"}`}
        >
          {saveState === "saving" && "Saving…"}
          {saveState === "saved" && "All changes saved"}
          {saveState === "error" && "Could not save — check connection"}
          {saveState === "idle" && " "}
        </p>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-muted">
          <span>
            {totals.done} of {totals.total} questions answered
          </span>
          <span>{totals.pct}%</span>
        </div>
        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-black/8">
          <div
            className="h-full bg-brand transition-[width]"
            style={{ width: `${totals.pct}%` }}
          />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
        <nav className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <ol className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {questionnaire.categories.map((c, i) => {
              const t = totals.perCategory[i];
              const complete = t.done === t.total;
              return (
                <li key={c.id} className="shrink-0 lg:shrink">
                  <button
                    onClick={() => setActiveIndex(i)}
                    className={`w-full whitespace-nowrap rounded px-3 py-2 text-left text-sm lg:whitespace-normal ${
                      i === activeIndex
                        ? "bg-brand text-white"
                        : "text-ink hover:bg-black/5"
                    }`}
                  >
                    <span className="block">{c.title}</span>
                    <span
                      className={`text-xs ${i === activeIndex ? "text-white/70" : complete ? "text-risk-low" : "text-muted"}`}
                    >
                      {t.done}/{t.total}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <section className="min-w-0 rounded-lg border border-black/10 bg-white p-4 sm:p-6">
          <h2 className="text-lg font-semibold text-brand">{category.title}</h2>
          <p className="mt-1 text-sm text-muted">{category.blurb}</p>

          <div className="mt-6 space-y-8">
            {category.questions.map((q) => (
              <QuestionField
                key={q.id}
                question={q}
                value={answers[q.id] ?? null}
                onChange={(v) => setAnswer(q.id, v)}
              />
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-6">
            <button
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              disabled={activeIndex === 0}
              className="rounded border border-black/15 px-4 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>

            {isLast ? (
              <button
                onClick={onComplete}
                disabled={submitting}
                className="rounded bg-accent px-5 py-2 text-sm font-medium text-ink hover:brightness-95 disabled:opacity-60"
              >
                {submitting ? "Generating report…" : "Complete and generate report"}
              </button>
            ) : (
              <button
                onClick={() => setActiveIndex((i) => i + 1)}
                className="rounded bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
              >
                Next section
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

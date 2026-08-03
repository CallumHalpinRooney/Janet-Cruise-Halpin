import AppShell from "@/components/AppShell";
import { createClientAndAssessment } from "@/app/actions";
import { questionnaire } from "@/config/questionnaire";

const sectors =
  questionnaire.categories[0].questions.find((q) => q.id === "org_sector")
    ?.options ?? [];
const employeeBands =
  questionnaire.categories[0].questions.find((q) => q.id === "org_employees")
    ?.options ?? [];

const field =
  "mt-1 w-full rounded border border-black/15 bg-white px-3 py-2 text-base outline-none focus:border-brand";

export default function NewClientPage() {
  return (
    <AppShell>
      <h1 className="text-2xl font-semibold text-brand">New assessment</h1>
      <p className="mt-1 text-sm text-muted">
        Create the client record, then enter their questionnaire answers.
      </p>

      <form
        action={createClientAndAssessment}
        className="mt-6 max-w-xl rounded-lg border border-black/10 bg-white p-6"
      >
        <label className="block text-sm font-medium">
          Business name
          <input name="business_name" required className={field} />
        </label>

        <label className="mt-4 block text-sm font-medium">
          Sector
          <select name="sector" className={field} defaultValue="">
            <option value="">Select…</option>
            {sectors.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <label className="mt-4 block text-sm font-medium">
          Employee count
          <select name="employee_count" className={field} defaultValue="">
            <option value="">Select…</option>
            {employeeBands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </label>

        <label className="mt-4 block text-sm font-medium">
          Contact name
          <input name="contact_name" className={field} />
        </label>

        <label className="mt-4 block text-sm font-medium">
          Contact email
          <input name="contact_email" type="email" className={field} />
        </label>

        <button
          type="submit"
          className="mt-6 rounded bg-brand px-4 py-2 font-medium text-white hover:bg-brand-dark"
        >
          Create and start questionnaire
        </button>
      </form>
    </AppShell>
  );
}

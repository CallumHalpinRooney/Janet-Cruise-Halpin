import type { Answers, AssessmentStatus } from "@/lib/types";

/**
 * Fixtures for DEMO_MODE — lets the whole UI be clicked through without a
 * Supabase project. Never used when DEMO_MODE is unset.
 */

export interface DemoAssessment {
  id: string;
  status: AssessmentStatus;
  created_at: string;
  completed_at: string | null;
  answers: Answers;
  client: {
    business_name: string;
    sector: string | null;
    contact_name: string | null;
    employee_count: string | null;
  };
  report: { closing_note: string | null; generated_at: string } | null;
}

const kilbride: Answers = {
  org_sector: "Retail",
  org_employees: "10-49",
  org_eu_data: "yes",
  org_contact: "no",
  org_dpo: "No — never assessed",
  map_categories: ["Contact details", "Financial / payment data", "Employee / HR data"],
  map_subjects: ["Customers", "Employees", "Website visitors"],
  map_storage: "Partially known — main systems only",
  map_paper: "no",
  basis_documented: "no",
  basis_marketing: "Not sure",
  basis_customer: "Contract",
  basis_employee: "Consent",
  basis_lia: "no",
  consent_optin: "Pre-ticked box",
  consent_records: "no",
  consent_cookies: "Yes — but cookies fire before consent",
  consent_unsubscribe: "yes",
  consent_list_hygiene: "Never cleaned — list has grown since inception",
  notice_exists: "yes",
  notice_point_of_collection: "no",
  notice_reviewed: "More than 2 years ago",
  notice_coverage: "No — it is a generic template",
  rights_process: "no",
  rights_response_time: "No requests received yet",
  rights_received: "no",
  rights_staff_aware: "no",
  retention_schedule: "no",
  retention_deletion: "No — everything is kept indefinitely",
  retention_backups: "Not sure",
  sec_encryption_transit: "yes",
  sec_encryption_rest: "no",
  sec_access_control: "Shared logins in use",
  sec_mfa: "On some systems (e.g. email only)",
  sec_backups: "Backed up, never tested",
  sec_passwords: "no",
  sec_training: "No training given",
  sec_policy: "no",
  sec_devices: "Personal devices used with some controls",
  proc_list: ["Payment gateway", "Email / newsletter tool", "Website hosting", "Accountant / payroll"],
  proc_inventory: "no",
  proc_dpas: "With some of them",
  proc_reviewed: "More than 2 years ago / never",
  transfer_outside_eea: "Yes",
  transfer_safeguards: "Not sure",
  transfer_documented: "no",
  breach_plan: "no",
  breach_register: "no",
  breach_72hr: "no",
  breach_reporting_route: "no",
  emp_hr_files: "Shared drive with broad access",
  emp_privacy_notice: "no",
  emp_cctv: "Yes — no signage or policy",
  emp_special_category: "No",
  emp_special_safeguards: "na",
  emp_dpia: "na",
  ropa_exists: "no",
  ropa_current: "na",
};

const carrig: Answers = {
  org_sector: "Professional services",
  org_employees: "5-9",
  org_eu_data: "yes",
  org_contact: "yes",
  org_dpo: "Yes — assessed and not required",
  map_categories: ["Contact details", "Financial / payment data", "Employee / HR data"],
  map_subjects: ["Customers", "Employees", "Suppliers / contractors"],
  map_storage: "Documented — all locations known and recorded",
  map_paper: "yes",
  basis_documented: "yes",
  basis_marketing: "Consent",
  basis_customer: "Contract",
  basis_employee: "Contract",
  basis_lia: "na",
  consent_optin: "Single opt-in, unticked box",
  consent_records: "yes",
  consent_cookies: "Yes — blocks non-essential cookies until consent",
  consent_unsubscribe: "yes",
  consent_list_hygiene: "Occasionally cleaned",
  notice_exists: "yes",
  notice_point_of_collection: "yes",
  notice_reviewed: "Within the last 12 months",
  notice_coverage: "Mostly — some gaps known",
  rights_process: "yes",
  rights_response_time: "Within 1 month",
  rights_received: "yes",
  rights_handling_notes:
    "One access request in 2025, fulfilled within three weeks by exporting the client file.",
  rights_staff_aware: "yes",
  retention_schedule: "yes",
  retention_deletion: "Occasionally / ad hoc",
  retention_backups: "Defined retention, deletion does not propagate",
  sec_encryption_transit: "yes",
  sec_encryption_rest: "yes",
  sec_access_control: "Role-based, least privilege, reviewed",
  sec_mfa: "Yes — on all systems",
  sec_backups: "Backed up and restore tested",
  sec_passwords: "yes",
  sec_training: "Once, at induction only",
  sec_policy: "yes",
  sec_devices: "Managed, encrypted, remote wipe available",
  proc_list: ["Email / newsletter tool", "Website hosting", "Accountant / payroll", "CRM"],
  proc_inventory: "yes",
  proc_dpas: "Yes — with all of them",
  proc_reviewed: "Within the last 12 months",
  transfer_outside_eea: "Yes",
  transfer_safeguards: "Standard Contractual Clauses (SCCs)",
  transfer_documented: "yes",
  breach_plan: "yes",
  breach_register: "yes",
  breach_72hr: "yes",
  breach_reporting_route: "yes",
  emp_hr_files: "Access-restricted system, HR only",
  emp_privacy_notice: "yes",
  emp_cctv: "No monitoring in place",
  emp_special_category: "No",
  emp_special_safeguards: "na",
  emp_dpia: "na",
  ropa_exists: "yes",
  ropa_current: "Out of date",
};

export const demoAssessments: DemoAssessment[] = [
  {
    id: "11111111-1111-1111-1111-111111111111",
    status: "Completed",
    created_at: "2026-07-14T09:30:00.000Z",
    completed_at: "2026-07-16T15:10:00.000Z",
    answers: kilbride,
    client: {
      business_name: "Kilbride Homeware Ltd",
      sector: "Retail",
      contact_name: "Marie Dunne",
      employee_count: "10-49",
    },
    report: { closing_note: null, generated_at: "2026-07-16T15:10:00.000Z" },
  },
  {
    id: "22222222-2222-2222-2222-222222222222",
    status: "Report Sent",
    created_at: "2026-06-28T11:00:00.000Z",
    completed_at: "2026-06-30T10:05:00.000Z",
    answers: carrig,
    client: {
      business_name: "Carrig Financial Advisors",
      sector: "Professional services",
      contact_name: "Eoin Brady",
      employee_count: "5-9",
    },
    report: { closing_note: null, generated_at: "2026-06-30T10:05:00.000Z" },
  },
  {
    id: "33333333-3333-3333-3333-333333333333",
    status: "Draft",
    created_at: "2026-08-01T08:45:00.000Z",
    completed_at: null,
    answers: {
      org_sector: "Hospitality",
      org_employees: "50-249",
      org_eu_data: "yes",
      org_contact: "yes",
      map_categories: ["Contact details", "Financial / payment data"],
      map_subjects: ["Customers", "Employees"],
    },
    client: {
      business_name: "Sliabh Rua Hotel Group",
      sector: "Hospitality",
      contact_name: "Aoife Nolan",
      employee_count: "50-249",
    },
    report: null,
  },
];

export const isDemoMode = process.env.DEMO_MODE === "1";

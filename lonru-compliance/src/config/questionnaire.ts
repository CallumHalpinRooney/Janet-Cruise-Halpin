import type { Questionnaire } from "@/lib/types";

/**
 * Edit questions here — nothing in the UI needs to change.
 * `risk` maps an answer value to a score: 0 compliant, 1 partial, 2 high risk.
 * Values absent from `risk` score 0. Multi-select scores the worst matching option.
 */
export const questionnaire: Questionnaire = {
  version: 1,
  categories: [
    {
      id: "organisation",
      title: "Organisation Overview",
      weight: 1,
      blurb:
        "Basic profile of the business and whether a formal data protection role is required.",
      questions: [
        {
          id: "org_sector",
          type: "select",
          text: "What sector does the business operate in?",
          options: [
            "Retail",
            "Hospitality",
            "Professional services",
            "Healthcare",
            "Construction",
            "Technology / SaaS",
            "Education",
            "Financial services",
            "Charity / non-profit",
            "Other",
          ],
        },
        {
          id: "org_employees",
          type: "select",
          text: "How many employees does the business have?",
          options: ["1-4", "5-9", "10-49", "50-249", "250+"],
        },
        {
          id: "org_eu_data",
          type: "yesno",
          text: "Does the business process personal data of EU/Irish customers?",
          risk: { no: 0, yes: 0, unsure: 2 },
          help: "If unsure, GDPR obligations cannot be scoped — treat as high risk.",
        },
        {
          id: "org_contact",
          type: "yesno",
          text: "Is there a nominated data protection contact within the business?",
          risk: { yes: 0, no: 2, unsure: 2 },
        },
        {
          id: "org_dpo",
          type: "select",
          text: "Has the business assessed whether a DPO is legally required?",
          options: [
            "Yes — assessed and DPO appointed",
            "Yes — assessed and not required",
            "No — never assessed",
            "Not sure",
          ],
          risk: { "No — never assessed": 2, "Not sure": 2 },
        },
        {
          id: "org_notes",
          type: "text",
          text: "Any other context about the organisation?",
        },
      ],
    },
    {
      id: "data_mapping",
      title: "Data Mapping",
      weight: 1.5,
      blurb:
        "What personal data is held, whose data it is, and where it physically lives.",
      questions: [
        {
          id: "map_categories",
          type: "multi",
          text: "What categories of personal data are collected?",
          options: [
            "Contact details",
            "Financial / payment data",
            "Health data",
            "Biometric data",
            "Children's data",
            "Employee / HR data",
            "Location data",
            "Not sure",
          ],
          risk: {
            "Health data": 1,
            "Biometric data": 1,
            "Children's data": 1,
            "Not sure": 2,
          },
          help: "Special category and children's data trigger extra safeguards.",
        },
        {
          id: "map_subjects",
          type: "multi",
          text: "Who are the data subjects?",
          options: [
            "Customers",
            "Employees",
            "Suppliers / contractors",
            "Website visitors",
            "Job applicants",
            "Not sure",
          ],
          risk: { "Not sure": 2 },
        },
        {
          id: "map_storage",
          type: "select",
          text: "Where is personal data stored?",
          options: [
            "Documented — all locations known and recorded",
            "Partially known — main systems only",
            "Not documented",
            "Not sure",
          ],
          risk: {
            "Partially known — main systems only": 1,
            "Not documented": 2,
            "Not sure": 2,
          },
        },
        {
          id: "map_paper",
          type: "yesno",
          text: "Is personal data held in paper records, and are those secured?",
          risk: { yes: 0, no: 1, unsure: 1 },
        },
      ],
    },
    {
      id: "lawful_basis",
      title: "Lawful Basis",
      weight: 2,
      blurb:
        "Every processing activity needs a documented legal basis under Article 6.",
      questions: [
        {
          id: "basis_documented",
          type: "yesno",
          text: "Has a lawful basis been identified and documented for each processing activity?",
          risk: { yes: 0, no: 2, unsure: 2 },
        },
        {
          id: "basis_marketing",
          type: "select",
          text: "What lawful basis is relied on for marketing?",
          options: [
            "Consent",
            "Legitimate interest",
            "Contract",
            "Legal obligation",
            "Not sure",
          ],
          risk: { "Not sure": 2, Contract: 1, "Legal obligation": 1 },
        },
        {
          id: "basis_customer",
          type: "select",
          text: "What lawful basis is relied on for customer/order processing?",
          options: [
            "Contract",
            "Consent",
            "Legal obligation",
            "Legitimate interest",
            "Not sure",
          ],
          risk: { "Not sure": 2 },
        },
        {
          id: "basis_employee",
          type: "select",
          text: "What lawful basis is relied on for employee data?",
          options: [
            "Contract",
            "Legal obligation",
            "Legitimate interest",
            "Consent",
            "Not sure",
          ],
          risk: { "Not sure": 2, Consent: 1 },
          help: "Consent is rarely valid for employees due to the power imbalance.",
        },
        {
          id: "basis_lia",
          type: "yesno",
          text: "Where legitimate interest is used, has a balancing test (LIA) been carried out?",
          risk: { yes: 0, no: 2, unsure: 1, na: 0 },
          allowNa: true,
        },
      ],
    },
    {
      id: "consent_marketing",
      title: "Consent & Marketing",
      weight: 1.5,
      blurb:
        "Consent must be freely given, specific, informed and as easy to withdraw as to give.",
      questions: [
        {
          id: "consent_optin",
          type: "select",
          text: "How do people opt in to email marketing?",
          options: [
            "Double opt-in (confirmation email)",
            "Single opt-in, unticked box",
            "Pre-ticked box",
            "Added automatically after purchase",
            "Not sure",
          ],
          risk: {
            "Single opt-in, unticked box": 1,
            "Pre-ticked box": 2,
            "Added automatically after purchase": 2,
            "Not sure": 2,
          },
        },
        {
          id: "consent_records",
          type: "yesno",
          text: "Are records kept of when and how each person consented?",
          risk: { yes: 0, no: 2, unsure: 2 },
        },
        {
          id: "consent_cookies",
          type: "select",
          text: "Is there a cookie consent banner, and does it work correctly?",
          options: [
            "Yes — blocks non-essential cookies until consent",
            "Yes — but cookies fire before consent",
            "Banner is notice-only (no choice)",
            "No banner",
            "Not sure",
          ],
          risk: {
            "Yes — but cookies fire before consent": 2,
            "Banner is notice-only (no choice)": 2,
            "No banner": 2,
            "Not sure": 2,
          },
        },
        {
          id: "consent_unsubscribe",
          type: "yesno",
          text: "Does every marketing email include a working one-click unsubscribe?",
          risk: { yes: 0, no: 2, unsure: 1 },
        },
        {
          id: "consent_list_hygiene",
          type: "select",
          text: "How is the marketing list maintained?",
          options: [
            "Reviewed and cleaned regularly",
            "Occasionally cleaned",
            "Never cleaned — list has grown since inception",
            "Not sure",
          ],
          risk: {
            "Occasionally cleaned": 1,
            "Never cleaned — list has grown since inception": 2,
            "Not sure": 1,
          },
        },
      ],
    },
    {
      id: "privacy_notices",
      title: "Privacy Notices",
      weight: 1,
      blurb:
        "Transparency obligations require clear information at the point data is collected.",
      questions: [
        {
          id: "notice_exists",
          type: "yesno",
          text: "Is there a privacy policy published on the website?",
          risk: { yes: 0, no: 2, unsure: 2 },
        },
        {
          id: "notice_point_of_collection",
          type: "yesno",
          text: "Is privacy information provided at the point of data collection (forms, sign-ups)?",
          risk: { yes: 0, no: 1, unsure: 1 },
        },
        {
          id: "notice_reviewed",
          type: "select",
          text: "When was the privacy policy last reviewed?",
          options: [
            "Within the last 12 months",
            "1-2 years ago",
            "More than 2 years ago",
            "Never reviewed since it was written",
            "Not sure",
          ],
          risk: {
            "1-2 years ago": 1,
            "More than 2 years ago": 2,
            "Never reviewed since it was written": 2,
            "Not sure": 1,
          },
        },
        {
          id: "notice_coverage",
          type: "select",
          text: "Does the policy cover all processing actually happening?",
          options: [
            "Yes — verified against activities",
            "Mostly — some gaps known",
            "No — it is a generic template",
            "Not sure",
          ],
          risk: {
            "Mostly — some gaps known": 1,
            "No — it is a generic template": 2,
            "Not sure": 1,
          },
        },
      ],
    },
    {
      id: "subject_rights",
      title: "Data Subject Rights",
      weight: 1.5,
      blurb:
        "Individuals can request access, erasure or correction — responses are due within one month.",
      questions: [
        {
          id: "rights_process",
          type: "yesno",
          text: "Is there a documented process for handling data subject requests?",
          risk: { yes: 0, no: 2, unsure: 2 },
        },
        {
          id: "rights_response_time",
          type: "select",
          text: "What is the typical response time to a request?",
          options: [
            "Within 1 month",
            "1-2 months",
            "Longer than 2 months",
            "No requests received yet",
            "Not sure",
          ],
          risk: {
            "1-2 months": 1,
            "Longer than 2 months": 2,
            "Not sure": 1,
          },
        },
        {
          id: "rights_received",
          type: "yesno",
          text: "Has the business ever received a data subject request?",
        },
        {
          id: "rights_handling_notes",
          type: "text",
          text: "If a request was received, how was it handled?",
        },
        {
          id: "rights_staff_aware",
          type: "yesno",
          text: "Do front-line staff know how to recognise and escalate a request?",
          risk: { yes: 0, no: 1, unsure: 1 },
        },
      ],
    },
    {
      id: "retention",
      title: "Data Retention",
      weight: 1,
      blurb:
        "Personal data must not be kept longer than necessary for the purpose it was collected.",
      questions: [
        {
          id: "retention_schedule",
          type: "yesno",
          text: "Is there a written retention schedule?",
          risk: { yes: 0, no: 1, unsure: 1 },
        },
        {
          id: "retention_deletion",
          type: "select",
          text: "Is data actually deleted when no longer needed?",
          options: [
            "Yes — routinely and on schedule",
            "Occasionally / ad hoc",
            "No — everything is kept indefinitely",
            "Not sure",
          ],
          risk: {
            "Occasionally / ad hoc": 1,
            "No — everything is kept indefinitely": 2,
            "Not sure": 1,
          },
        },
        {
          id: "retention_backups",
          type: "select",
          text: "How long are backups retained, and is deletion reflected in them?",
          options: [
            "Defined backup retention, deletion propagates",
            "Defined retention, deletion does not propagate",
            "Backups kept indefinitely",
            "Not sure",
          ],
          risk: {
            "Defined retention, deletion does not propagate": 1,
            "Backups kept indefinitely": 1,
            "Not sure": 1,
          },
        },
      ],
    },
    {
      id: "security",
      title: "Security Measures",
      weight: 2,
      blurb:
        "Article 32 requires appropriate technical and organisational measures — this is the most commonly enforced area.",
      questions: [
        {
          id: "sec_encryption_transit",
          type: "yesno",
          text: "Is data encrypted in transit (HTTPS across the site and all forms)?",
          risk: { yes: 0, no: 2, unsure: 2 },
        },
        {
          id: "sec_encryption_rest",
          type: "yesno",
          text: "Is data encrypted at rest (databases, laptops, backups)?",
          risk: { yes: 0, no: 2, unsure: 1 },
        },
        {
          id: "sec_access_control",
          type: "select",
          text: "How is access to personal data controlled?",
          options: [
            "Role-based, least privilege, reviewed",
            "Individual accounts but no review",
            "Shared logins in use",
            "Not sure",
          ],
          risk: {
            "Individual accounts but no review": 1,
            "Shared logins in use": 2,
            "Not sure": 2,
          },
        },
        {
          id: "sec_mfa",
          type: "select",
          text: "Is multi-factor authentication enabled on business systems?",
          options: [
            "Yes — on all systems",
            "On some systems (e.g. email only)",
            "No",
            "Not sure",
          ],
          risk: {
            "On some systems (e.g. email only)": 1,
            No: 2,
            "Not sure": 2,
          },
        },
        {
          id: "sec_backups",
          type: "select",
          text: "Are backups taken and has restoration been tested?",
          options: [
            "Backed up and restore tested",
            "Backed up, never tested",
            "No backups",
            "Not sure",
          ],
          risk: {
            "Backed up, never tested": 1,
            "No backups": 2,
            "Not sure": 2,
          },
        },
        {
          id: "sec_passwords",
          type: "yesno",
          text: "Is there a password policy, and is a password manager used?",
          risk: { yes: 0, no: 1, unsure: 1 },
        },
        {
          id: "sec_training",
          type: "select",
          text: "Have staff received data protection training?",
          options: [
            "Yes — annually refreshed",
            "Once, at induction only",
            "No training given",
            "Not sure",
          ],
          risk: {
            "Once, at induction only": 1,
            "No training given": 2,
            "Not sure": 2,
          },
        },
        {
          id: "sec_policy",
          type: "yesno",
          text: "Is there a written information security policy?",
          risk: { yes: 0, no: 1, unsure: 1 },
        },
        {
          id: "sec_devices",
          type: "select",
          text: "How are laptops, phones and removable media managed?",
          options: [
            "Managed, encrypted, remote wipe available",
            "Personal devices used with some controls",
            "Personal devices, no controls",
            "Not sure",
          ],
          risk: {
            "Personal devices used with some controls": 1,
            "Personal devices, no controls": 2,
            "Not sure": 2,
          },
        },
      ],
    },
    {
      id: "processors",
      title: "Third-Party Processors",
      weight: 1.5,
      blurb:
        "Any supplier handling personal data on the business's behalf needs a written Article 28 agreement.",
      questions: [
        {
          id: "proc_list",
          type: "multi",
          text: "Which third-party processors are used?",
          options: [
            "Payment gateway",
            "Email / newsletter tool",
            "Website hosting",
            "Accountant / payroll",
            "CRM",
            "Cloud storage",
            "Marketing agency",
            "Not sure",
          ],
          risk: { "Not sure": 2 },
        },
        {
          id: "proc_inventory",
          type: "yesno",
          text: "Is there a written list of all processors and what data they handle?",
          risk: { yes: 0, no: 2, unsure: 2 },
        },
        {
          id: "proc_dpas",
          type: "select",
          text: "Are data processing agreements (DPAs) in place with each processor?",
          options: [
            "Yes — with all of them",
            "With some of them",
            "None in place",
            "Not sure",
          ],
          risk: {
            "With some of them": 1,
            "None in place": 2,
            "Not sure": 2,
          },
        },
        {
          id: "proc_reviewed",
          type: "select",
          text: "When were processor arrangements last reviewed?",
          options: [
            "Within the last 12 months",
            "1-2 years ago",
            "More than 2 years ago / never",
            "Not sure",
          ],
          risk: {
            "1-2 years ago": 1,
            "More than 2 years ago / never": 1,
            "Not sure": 1,
          },
        },
      ],
    },
    {
      id: "transfers",
      title: "International Transfers",
      weight: 1.5,
      blurb:
        "Sending personal data outside the EEA — common with US SaaS tools — needs a documented transfer safeguard.",
      questions: [
        {
          id: "transfer_outside_eea",
          type: "select",
          text: "Is personal data stored or processed outside the EEA?",
          options: ["No", "Yes", "Not sure"],
          risk: { "Not sure": 2 },
        },
        {
          id: "transfer_safeguards",
          type: "select",
          text: "What safeguards are in place for those transfers?",
          options: [
            "Adequacy decision (e.g. EU-US Data Privacy Framework)",
            "Standard Contractual Clauses (SCCs)",
            "No safeguards identified",
            "Not sure",
          ],
          risk: { "No safeguards identified": 2, "Not sure": 2, na: 0 },
          allowNa: true,
        },
        {
          id: "transfer_documented",
          type: "yesno",
          text: "Are international transfers documented anywhere?",
          risk: { yes: 0, no: 1, unsure: 1, na: 0 },
          allowNa: true,
        },
      ],
    },
    {
      id: "breach",
      title: "Breach Procedures",
      weight: 2,
      blurb:
        "Reportable breaches must reach the Data Protection Commission within 72 hours of awareness.",
      questions: [
        {
          id: "breach_plan",
          type: "yesno",
          text: "Is there a written incident response plan?",
          risk: { yes: 0, no: 2, unsure: 2 },
        },
        {
          id: "breach_register",
          type: "yesno",
          text: "Is there a breach register recording all incidents, reportable or not?",
          risk: { yes: 0, no: 2, unsure: 2 },
        },
        {
          id: "breach_72hr",
          type: "yesno",
          text: "Is the business aware of the 72-hour DPC notification requirement?",
          risk: { yes: 0, no: 2, unsure: 2 },
        },
        {
          id: "breach_reporting_route",
          type: "yesno",
          text: "Do staff know who to tell if they suspect a breach?",
          risk: { yes: 0, no: 1, unsure: 1 },
        },
        {
          id: "breach_history",
          type: "text",
          text: "Have there been any incidents to date? Describe briefly.",
        },
      ],
    },
    {
      id: "employee_special",
      title: "Employee & Special Category Data",
      weight: 2,
      blurb:
        "HR data, monitoring and special category data carry the heaviest obligations and the heaviest penalties.",
      questions: [
        {
          id: "emp_hr_files",
          type: "select",
          text: "How is HR and employee data stored and secured?",
          options: [
            "Access-restricted system, HR only",
            "Shared drive with broad access",
            "Paper files, unlocked",
            "Not sure",
          ],
          risk: {
            "Shared drive with broad access": 2,
            "Paper files, unlocked": 2,
            "Not sure": 2,
          },
        },
        {
          id: "emp_privacy_notice",
          type: "yesno",
          text: "Have employees been given an employee privacy notice?",
          risk: { yes: 0, no: 2, unsure: 2 },
        },
        {
          id: "emp_cctv",
          type: "select",
          text: "Is CCTV or any employee monitoring in place, and is it disclosed?",
          options: [
            "No monitoring in place",
            "Yes — signage and policy in place",
            "Yes — no signage or policy",
            "Not sure",
          ],
          risk: { "Yes — no signage or policy": 2, "Not sure": 2 },
        },
        {
          id: "emp_special_category",
          type: "select",
          text: "Is any special category data processed (health, biometric, trade union, etc.)?",
          options: ["No", "Yes", "Not sure"],
          risk: { "Not sure": 2 },
        },
        {
          id: "emp_special_safeguards",
          type: "select",
          text: "What extra safeguards apply to that special category data?",
          options: [
            "Article 9 condition identified and safeguards documented",
            "Some safeguards, not documented",
            "None",
            "Not sure",
          ],
          risk: {
            "Some safeguards, not documented": 1,
            None: 2,
            "Not sure": 2,
            na: 0,
          },
          allowNa: true,
        },
        {
          id: "emp_dpia",
          type: "yesno",
          text: "Has a DPIA been carried out for high-risk processing (monitoring, health data, profiling)?",
          risk: { yes: 0, no: 2, unsure: 2, na: 0 },
          allowNa: true,
        },
      ],
    },
    {
      id: "ropa",
      title: "Records of Processing (ROPA)",
      weight: 1.5,
      blurb:
        "A Record of Processing Activities is the document the DPC asks for first in any enquiry.",
      questions: [
        {
          id: "ropa_exists",
          type: "yesno",
          text: "Does a formal Record of Processing Activities exist?",
          risk: { yes: 0, no: 2, unsure: 2 },
        },
        {
          id: "ropa_current",
          type: "select",
          text: "How current is the ROPA?",
          options: [
            "Updated within the last 12 months",
            "Out of date",
            "Not sure",
          ],
          risk: { "Out of date": 1, "Not sure": 1, na: 0 },
          allowNa: true,
        },
      ],
    },
  ],
};

export const HIGH_WEIGHT_THRESHOLD = 1.5;

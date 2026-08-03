import type { RiskScore } from "@/lib/types";

/**
 * Plain-English actions shown in the report's prioritised action list.
 * Keyed by question id; `2` is the non-compliant wording, `1` the partial wording.
 * Falls back to a generic line if a question has no entry.
 */
const recommendations: Record<string, Partial<Record<RiskScore, string>>> = {
  org_eu_data: {
    2: "Confirm whether you handle personal data of people in Ireland or the EU. Until that is settled you cannot know which obligations apply to you.",
  },
  org_contact: {
    2: "Nominate one person as the point of contact for data protection questions and put their name in your privacy policy. This does not have to be a formal DPO.",
  },
  org_dpo: {
    2: "Carry out a short assessment of whether you are legally required to appoint a Data Protection Officer, and write down the conclusion either way.",
  },
  map_categories: {
    2: "Write down every type of personal information the business collects. You cannot protect or delete data you have not listed.",
    1: "You handle sensitive categories of data (health, biometric or children's). These need extra justification and extra protection — document what you hold and why.",
  },
  map_subjects: {
    2: "List whose data you hold — customers, staff, suppliers, website visitors. Each group has different expectations and different notices.",
  },
  map_storage: {
    2: "Map where personal data actually lives: which systems, which cloud tools, which laptops, which filing cabinets. This is the foundation of everything else.",
    1: "Extend your data map beyond the main systems to cover spreadsheets, shared drives, email archives and paper records.",
  },
  map_paper: {
    1: "Store paper records containing personal data in a locked cabinet in a restricted area, and shred them when no longer needed.",
  },
  basis_documented: {
    2: "For each thing you do with personal data, write down which of the six legal grounds you rely on. Without this you have no defensible basis for processing at all.",
  },
  basis_marketing: {
    2: "Decide and record the legal ground for your marketing. In practice this is almost always consent, or soft opt-in for existing customers.",
    1: "The basis chosen for marketing is unusual. Review whether consent or soft opt-in is the correct ground and document the reasoning.",
  },
  basis_customer: {
    2: "Record the legal ground for processing customer orders — normally 'contract' — so it is clear and consistent across your notices.",
  },
  basis_employee: {
    2: "Record the legal ground for handling employee data. This is normally contract and legal obligation, not consent.",
    1: "Consent is a weak basis for employee data because staff cannot freely refuse. Switch to contract or legal obligation and update your employee notice.",
  },
  basis_lia: {
    2: "Where you rely on legitimate interest, carry out and keep a short balancing test showing why your interest does not override the individual's rights.",
    1: "Formalise your legitimate interest reasoning into a written balancing test — a single page is enough.",
  },
  consent_optin: {
    2: "Fix how people join your mailing list. Pre-ticked boxes and automatic additions after purchase are not valid consent. Use an unticked box, ideally with a confirmation email.",
    1: "Consider moving to double opt-in. It gives you proof of consent and a cleaner, more engaged list.",
  },
  consent_records: {
    2: "Keep a record of when, how and for what each subscriber consented. If you cannot evidence consent, you cannot rely on it.",
  },
  consent_cookies: {
    2: "Fix your cookie banner so that non-essential cookies and trackers do not load until the visitor actively accepts, and refusing is as easy as accepting. This is one of the most visible and most frequently complained-about issues.",
  },
  consent_unsubscribe: {
    2: "Add a working unsubscribe link to every marketing email and make sure opt-outs are actioned promptly.",
    1: "Test your unsubscribe link end to end and confirm removals actually take effect in your sending tool.",
  },
  consent_list_hygiene: {
    2: "Clean your marketing list. Contacts who never consented, or who have not engaged in years, should be removed rather than carried forward.",
    1: "Set a recurring reminder to review and clean the marketing list.",
  },
  notice_exists: {
    2: "Publish a privacy policy on your website that reflects what you actually do with people's data. This is a baseline transparency requirement.",
  },
  notice_point_of_collection: {
    1: "Add a short privacy line and a link to your policy at every point you collect data — contact forms, sign-ups, checkout.",
  },
  notice_reviewed: {
    2: "Your privacy policy has not been reviewed recently. Revisit it against what the business currently does and update it.",
    1: "Schedule an annual review of your privacy policy so it keeps pace with new tools and services.",
  },
  notice_coverage: {
    2: "Your privacy policy is a generic template and does not describe your actual processing. Rewrite it around your real systems, suppliers and purposes.",
    1: "Close the known gaps between your privacy policy and what the business actually does.",
  },
  rights_process: {
    2: "Write a simple procedure for handling requests for access, correction or deletion — who receives it, how identity is verified, who responds, and the one-month deadline.",
  },
  rights_response_time: {
    2: "Requests are taking far longer than the one-month statutory deadline. Missing this deadline is itself a breach and a common source of complaints.",
    1: "Tighten your response process so requests are completed within one month.",
  },
  rights_staff_aware: {
    1: "Brief front-line staff so they can recognise a data request in any form — including an informal email — and escalate it immediately.",
  },
  retention_schedule: {
    1: "Write a simple retention schedule setting out how long each type of record is kept and why.",
  },
  retention_deletion: {
    2: "Data is being kept indefinitely. Set retention periods and actually delete data that has passed them.",
    1: "Move deletion from ad hoc to a scheduled routine so it happens consistently.",
  },
  retention_backups: {
    1: "Define how long backups are kept and make sure deletions eventually flow through to them.",
  },
  sec_encryption_transit: {
    2: "Make sure the whole site, including every form, is served over HTTPS with a valid certificate. Unencrypted forms collecting personal data are an obvious and easily-spotted failure.",
  },
  sec_encryption_rest: {
    2: "Turn on device encryption for laptops and phones, and confirm your cloud providers encrypt stored data and backups.",
    1: "Confirm and document that stored data and backups are encrypted.",
  },
  sec_access_control: {
    2: "Stop using shared logins. Every person should have their own account so access can be granted, removed and traced.",
    1: "Review who has access to personal data at least annually and remove access that is no longer needed, especially for leavers.",
  },
  sec_mfa: {
    2: "Turn on multi-factor authentication on email, cloud storage and any system holding personal data. This is the single highest-value security fix available to a small business.",
    1: "Extend multi-factor authentication beyond email to every system holding personal data.",
  },
  sec_backups: {
    2: "Put backups in place for all systems holding personal data. Without them, a ransomware incident becomes a permanent loss and a reportable breach.",
    1: "Test restoring from backup. An untested backup is not a backup.",
  },
  sec_passwords: {
    1: "Adopt a password manager and a short written password standard so staff are not reusing credentials.",
  },
  sec_training: {
    2: "Give staff basic data protection training. Most breaches in small businesses come from everyday mistakes, not attacks.",
    1: "Refresh data protection training annually rather than at induction only, and keep a record of attendance.",
  },
  sec_policy: {
    1: "Write a short information security policy covering passwords, devices, email and what to do if something goes wrong.",
  },
  sec_devices: {
    2: "Personal devices are being used with no controls. At minimum require encryption, screen locks and the ability to remove business data when someone leaves.",
    1: "Strengthen controls on personal devices used for work — encryption, screen lock and remote wipe.",
  },
  proc_list: {
    2: "Identify every supplier that touches personal data on your behalf, including tools staff signed up for independently.",
  },
  proc_inventory: {
    2: "Build a written list of your processors, what data each one handles and where they are based. You will need this for your ROPA and for any DPC enquiry.",
  },
  proc_dpas: {
    2: "Put data processing agreements in place with every supplier handling personal data. Most large providers publish one you can accept online.",
    1: "Close the gaps — some suppliers still have no processing agreement in place.",
  },
  proc_reviewed: {
    1: "Review supplier arrangements annually, particularly when tools are added or changed.",
  },
  transfer_outside_eea: {
    2: "Establish whether any of your tools store data outside the EEA. Most US-based email, CRM and analytics tools do.",
  },
  transfer_safeguards: {
    2: "Identify a lawful transfer mechanism for data leaving the EEA — usually the EU-US Data Privacy Framework or Standard Contractual Clauses — and keep the evidence.",
  },
  transfer_documented: {
    1: "Record your international transfers and the safeguard relied on for each in your ROPA.",
  },
  breach_plan: {
    2: "Write a one-page incident response plan: who is told, who decides whether it is reportable, and how the 72-hour clock is met.",
  },
  breach_register: {
    2: "Start a breach register. You are required to record all incidents, including those you decide not to report.",
  },
  breach_72hr: {
    2: "Make sure whoever would handle an incident knows that reportable breaches must reach the Data Protection Commission within 72 hours of you becoming aware.",
  },
  breach_reporting_route: {
    1: "Tell staff who to contact the moment they suspect data has been lost, sent to the wrong person or exposed. Speed matters more than certainty.",
  },
  emp_hr_files: {
    2: "Restrict access to HR and employee records. Broad shared-drive access or unlocked paper files are a common source of internal complaints.",
  },
  emp_privacy_notice: {
    2: "Give every employee a privacy notice explaining what data you hold about them, why, and how long you keep it.",
  },
  emp_cctv: {
    2: "CCTV or monitoring without signage and a written policy is not lawful. Put up clear signage, write a monitoring policy and tell staff.",
  },
  emp_special_category: {
    2: "Establish whether you hold special category data such as health or sick-leave records. These carry significantly heavier obligations.",
  },
  emp_special_safeguards: {
    2: "Identify the Article 9 condition that permits your special category processing and document the additional safeguards around it.",
    1: "Write down the safeguards you already apply to special category data so they can be demonstrated.",
  },
  emp_dpia: {
    2: "Carry out a Data Protection Impact Assessment for your high-risk processing. Where one is required, not having it is itself a breach.",
    1: "Document your DPIA screening decision, even where you concluded a full assessment was not needed.",
  },
  ropa_exists: {
    2: "Create a Record of Processing Activities. This is the first document the Data Protection Commission asks for, and it makes every other task on this list easier.",
  },
  ropa_current: {
    1: "Bring your Record of Processing Activities up to date and review it annually.",
  },
};

const FALLBACK: Record<RiskScore, string> = {
  0: "",
  1: "Review this area and bring it in line with expected practice.",
  2: "This area does not currently meet expected requirements and should be addressed as a priority.",
};

export function recommendationFor(questionId: string, score: RiskScore): string {
  return recommendations[questionId]?.[score] ?? FALLBACK[score];
}

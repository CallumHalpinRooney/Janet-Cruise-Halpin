/** Placeholder Lonrú branding — swap these for the real palette and logo. */
export const branding = {
  name: "Lonrú",
  productName: "Lonrú Compliance",
  tagline: "GDPR risk assessment for Irish SMEs",
  /** Replace with the supplied logo (put the file in /public and set the path). */
  logoPath: "/lonru-logo.svg",
  colors: {
    primary: "#0F3D3E",
    accent: "#C9A227",
    ink: "#12211F",
    muted: "#5C6B69",
    light: "#F4F1EA",
    low: "#2E7D5B",
    medium: "#C98A1F",
    high: "#B03A2E",
  },
  contact: {
    email: "hello@lonru.ie",
    website: "lonru.ie",
  },
  reportDisclaimer:
    "This document is a risk assessment, not a certificate or statement of compliance. It reflects the information provided by the business at the date of assessment and does not constitute legal advice.",
  defaultClosingNote:
    "Lonrú can help you implement these fixes. We work with Irish SMEs to close the gaps identified above — starting with the critical items — and to put the documentation in place that a regulator would expect to see. Get in touch to discuss a scope and timeline that suits your business.",
} as const;

export const ratingColor = {
  Low: branding.colors.low,
  Medium: branding.colors.medium,
  High: branding.colors.high,
} as const;

import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import { branding } from "@/config/branding";
import type { ActionTier, RiskRating, ScoringResult } from "@/lib/types";

const c = branding.colors;

const ratingColor: Record<RiskRating, string> = {
  Low: c.low,
  Medium: c.medium,
  High: c.high,
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 48,
    paddingBottom: 64,
    paddingHorizontal: 48,
    fontSize: 10.5,
    lineHeight: 1.5,
    color: c.ink,
    fontFamily: "Helvetica",
  },
  cover: {
    flexDirection: "column",
    justifyContent: "center",
    height: "100%",
  },
  brandBar: { width: 64, height: 5, backgroundColor: c.accent, marginBottom: 24 },
  coverBrand: { fontSize: 13, letterSpacing: 3, color: c.primary },
  coverTitle: { fontSize: 30, marginTop: 20, color: c.primary },
  coverBusiness: { fontSize: 18, marginTop: 8, color: c.ink },
  coverMeta: { fontSize: 10, marginTop: 24, color: c.muted },
  h2: {
    fontSize: 15,
    color: c.primary,
    marginBottom: 8,
  },
  h3: { fontSize: 11.5, marginTop: 14, marginBottom: 4 },
  p: { marginBottom: 8 },
  muted: { color: c.muted, fontSize: 9 },
  scoreRow: { flexDirection: "row", marginBottom: 14 },
  scoreBox: {
    marginRight: 28,
  },
  scoreValue: { fontSize: 26, color: c.primary },
  card: {
    borderLeftWidth: 3,
    paddingLeft: 10,
    paddingVertical: 6,
    marginBottom: 8,
  },
  cardHead: { flexDirection: "row", justifyContent: "space-between" },
  cardTitle: { fontSize: 11 },
  pill: { fontSize: 9 },
  actionItem: {
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: "#e2e0da",
  },
  closing: {
    marginTop: 8,
    backgroundColor: c.light,
    padding: 14,
  },
  footer: {
    position: "absolute",
    bottom: 28,
    left: 48,
    right: 48,
    fontSize: 7.5,
    color: c.muted,
    borderTopWidth: 0.5,
    borderTopColor: "#dcd9d1",
    paddingTop: 6,
  },
});

const TIER_HEADINGS: Record<ActionTier, string> = {
  Critical: "Critical — address immediately",
  Important: "Important — address soon",
  Recommended: "Recommended — best practice",
};

const TIER_BLURBS: Record<ActionTier, string> = {
  Critical:
    "These items represent real legal exposure. They should be dealt with first.",
  Important:
    "These gaps would be difficult to defend if the business were questioned.",
  Recommended:
    "Not urgent, but worth doing to put the business on a solid footing.",
};

function Footer() {
  return (
    <View style={styles.footer} fixed>
      <Text>{branding.reportDisclaimer}</Text>
      <Text
        render={({ pageNumber, totalPages }) =>
          `${branding.name} · ${branding.contact.website} · Page ${pageNumber} of ${totalPages}`
        }
      />
    </View>
  );
}

export interface ReportDocumentProps {
  businessName: string;
  sector: string | null;
  contactName: string | null;
  generatedAt: string;
  closingNote: string;
  result: ScoringResult;
}

export function ReportDocument({
  businessName,
  sector,
  contactName,
  generatedAt,
  closingNote,
  result,
}: ReportDocumentProps) {
  const date = new Date(generatedAt).toLocaleDateString("en-IE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <Document title={`GDPR Risk Assessment — ${businessName}`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.cover}>
          <View style={styles.brandBar} />
          <Text style={styles.coverBrand}>{branding.name.toUpperCase()}</Text>
          <Text style={styles.coverTitle}>GDPR Risk Assessment</Text>
          <Text style={styles.coverBusiness}>{businessName}</Text>
          <Text style={styles.coverMeta}>
            {sector ? `${sector}\n` : ""}
            {contactName ? `Prepared for ${contactName}\n` : ""}
            {date}
          </Text>
        </View>
        <Footer />
      </Page>

      <Page size="A4" style={styles.page}>
        <Text style={styles.h2}>Executive summary</Text>
        <View style={styles.scoreRow}>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreValue}>{result.overallPercentage}%</Text>
            <Text style={styles.muted}>Overall score</Text>
          </View>
          <View style={styles.scoreBox}>
            <Text
              style={{
                fontSize: 26,
                color: ratingColor[result.overallRating],
              }}
            >
              {result.overallRating}
            </Text>
            <Text style={styles.muted}>Risk rating</Text>
          </View>
          <View style={styles.scoreBox}>
            <Text style={{ fontSize: 26, color: c.muted }}>
              {result.completeness}%
            </Text>
            <Text style={styles.muted}>Questionnaire completeness</Text>
          </View>
        </View>
        <Text style={styles.p}>{result.executiveSummary}</Text>

        <Text style={[styles.h2, { marginTop: 18 }]}>Category breakdown</Text>
        {result.categoryScores.map((cat) => (
          <View
            key={cat.categoryId}
            style={[styles.card, { borderLeftColor: ratingColor[cat.rating] }]}
            wrap={false}
          >
            <View style={styles.cardHead}>
              <Text style={styles.cardTitle}>{cat.title}</Text>
              <Text style={[styles.pill, { color: ratingColor[cat.rating] }]}>
                {cat.rating} · {cat.percentage}%
              </Text>
            </View>
            <Text style={styles.muted}>{cat.summary}</Text>
          </View>
        ))}
        <Footer />
      </Page>

      <Page size="A4" style={styles.page}>
        <Text style={styles.h2}>What to do next</Text>
        {result.actionItems.length === 0 && (
          <Text style={styles.p}>
            No actions were identified from the answers provided.
          </Text>
        )}
        {(["Critical", "Important", "Recommended"] as ActionTier[]).map(
          (tier) => {
            const items = result.actionItems.filter((a) => a.tier === tier);
            if (!items.length) return null;
            return (
              <View key={tier}>
                <Text style={styles.h3}>{TIER_HEADINGS[tier]}</Text>
                <Text style={[styles.muted, { marginBottom: 6 }]}>
                  {TIER_BLURBS[tier]}
                </Text>
                {items.map((a, i) => (
                  <View key={a.questionId} style={styles.actionItem} wrap={false}>
                    <Text>
                      {i + 1}. {a.recommendation}
                    </Text>
                    <Text style={styles.muted}>
                      {a.category} — answer given: {a.answer}
                    </Text>
                  </View>
                ))}
              </View>
            );
          },
        )}

        <Text style={[styles.h2, { marginTop: 18 }]}>
          How {branding.name} can help
        </Text>
        <View style={styles.closing}>
          <Text>{closingNote}</Text>
          <Text style={[styles.muted, { marginTop: 8 }]}>
            {branding.contact.email} · {branding.contact.website}
          </Text>
        </View>
        <Footer />
      </Page>
    </Document>
  );
}

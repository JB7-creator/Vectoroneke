import { describe, expect, it } from "vitest";
import {
  calculateQuotationTotals,
  estimateReadingTimeMinutes,
  formatMoneyMinor,
  majorToMinor,
  minorToMajorString,
} from "@/lib/money";
import { sanitizeCsvCell, slugify } from "@/lib/supabase/errors";

describe("deterministic integer minor-unit money math", () => {
  it("converts major to minor units accurately without float drift", () => {
    expect(majorToMinor("12500.50")).toBe(1250050);
    expect(majorToMinor("1,000")).toBe(100000);
    expect(majorToMinor("0.10")).toBe(10);
    expect(majorToMinor("19.99")).toBe(1999);
    expect(minorToMajorString(1250050)).toBe("12500.50");
  });

  it("formats KES currency cleanly", () => {
    expect(formatMoneyMinor(1250050, "KES")).toBe("KES 12,500.50");
    expect(formatMoneyMinor(null, "KES")).toBe("—");
  });

  it("computes subtotal, percentage discount, VAT basis points, and total deterministically", () => {
    const totals = calculateQuotationTotals({
      items: [
        { quantity: 2, unitPriceMinor: 500000 }, // 10,000.00
        { quantity: 1.5, unitPriceMinor: 200000 }, // 3,000.00
      ],
      discountType: "percent",
      discountValue: 10, // 1,300.00
      taxRateBps: 1600, // 16% on 11,700.00 = 1,872.00
    });

    expect(totals.subtotalMinor).toBe(1300000);
    expect(totals.discountMinor).toBe(130000);
    expect(totals.taxableMinor).toBe(1170000);
    expect(totals.taxMinor).toBe(187200);
    expect(totals.totalMinor).toBe(1357200);
  });

  it("clamps fixed discounts so totals never become negative", () => {
    const totals = calculateQuotationTotals({
      items: [{ quantity: 1, unitPriceMinor: 50000 }],
      discountType: "fixed",
      discountValue: 99999,
      taxRateBps: 1600,
    });
    expect(totals.discountMinor).toBe(50000);
    expect(totals.taxableMinor).toBe(0);
    expect(totals.taxMinor).toBe(0);
    expect(totals.totalMinor).toBe(0);
  });
});

describe("editorial & security helpers", () => {
  it("estimates reading time reliably", () => {
    const words = Array.from({ length: 440 }, () => "workflow").join(" ");
    expect(estimateReadingTimeMinutes([{ heading: "Intro", paragraphs: [words] }])).toBe(2);
    expect(estimateReadingTimeMinutes([])).toBe(1);
  });

  it("slugifies titles safely", () => {
    expect(slugify("Unified Enquiry Intake & Follow-Up Desk!")).toBe(
      "unified-enquiry-intake-follow-up-desk",
    );
  });

  it("neutralizes CSV formula injection", () => {
    expect(sanitizeCsvCell("=CMD|' /C calc'!A0")).toBe("\"'=CMD|' /C calc'!A0\"");
    expect(sanitizeCsvCell("Normal Business Ltd")).toBe('"Normal Business Ltd"');
  });
});

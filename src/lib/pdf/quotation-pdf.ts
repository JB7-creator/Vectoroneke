import "server-only";

import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { formatMoneyMinor } from "@/lib/money";
import { siteConfig } from "@/lib/site-config";
import type { QuotationItemRow, QuotationRow } from "@/types/database";

const BURGUNDY = rgb(75 / 255, 14 / 255, 30 / 255); // #4B0E1E
const PINE = rgb(143 / 255, 175 / 255, 143 / 255); // #8FAF8F
const CREAM = rgb(243 / 255, 230 / 255, 210 / 255); // #F3E6D2
const INK = rgb(31 / 255, 23 / 255, 24 / 255);
const MUTED = rgb(91 / 255, 82 / 255, 78 / 255);
const BORDER = rgb(214 / 255, 206 / 255, 192 / 255);

function wrapText(text: string, maxChars: number): string[] {
  const clean = text.replace(/\r/g, "");
  const out: string[] = [];
  for (const para of clean.split("\n")) {
    const trimmed = para.trim();
    if (!trimmed) {
      out.push("");
      continue;
    }
    const words = trimmed.split(/\s+/);
    let line = "";
    for (const word of words) {
      if ((line + " " + word).trim().length <= maxChars) {
        line = (line + " " + word).trim();
      } else {
        if (line) out.push(line);
        line = word;
      }
    }
    if (line) out.push(line);
  }
  return out;
}

/**
 * Generates a real, downloadable, vector PDF quotation for Vector One.
 * Strictly deterministic using persisted minor-unit integer totals.
 */
export async function generateQuotationPdfBuffer(params: {
  quotation: QuotationRow;
  items: QuotationItemRow[];
  companyName?: string | null;
  contactName?: string | null;
  contactEmail?: string | null;
}): Promise<Uint8Array> {
  const { quotation, items, companyName, contactName, contactEmail } = params;
  const pdf = await PDFDocument.create();
  const fontRegular = await pdf.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595.28; // A4
  const pageHeight = 841.89;
  const margin = 44;
  let page = pdf.addPage([pageWidth, pageHeight]);
  let y = pageHeight - 48;

  const ensureSpace = (needed: number) => {
    if (y - needed < 56) {
      page = pdf.addPage([pageWidth, pageHeight]);
      y = pageHeight - 52;
    }
  };

  // Header band
  page.drawRectangle({
    x: 0,
    y: pageHeight - 92,
    width: pageWidth,
    height: 92,
    color: BURGUNDY,
  });
  page.drawText("VECTOR ONE", {
    x: margin,
    y: pageHeight - 44,
    size: 18,
    font: fontBold,
    color: CREAM,
  });
  page.drawText(siteConfig.descriptor.toUpperCase(), {
    x: margin,
    y: pageHeight - 60,
    size: 7.5,
    font: fontRegular,
    color: PINE,
  });
  page.drawText(`QUOTATION  ${quotation.quote_number} (v${quotation.version})`, {
    x: pageWidth - margin - 210,
    y: pageHeight - 44,
    size: 10.5,
    font: fontBold,
    color: CREAM,
  });
  page.drawText(`Status: ${quotation.status.replace("_", " ").toUpperCase()}`, {
    x: pageWidth - margin - 210,
    y: pageHeight - 60,
    size: 8.5,
    font: fontRegular,
    color: PINE,
  });

  y = pageHeight - 122;

  // Title & Client Details
  page.drawText(quotation.title, {
    x: margin,
    y,
    size: 15,
    font: fontBold,
    color: BURGUNDY,
  });
  y -= 24;

  const colRight = pageWidth / 2 + 24;
  page.drawText("PREPARED FOR", { x: margin, y, size: 7.5, font: fontBold, color: MUTED });
  page.drawText("DOCUMENT DETAILS", { x: colRight, y, size: 7.5, font: fontBold, color: MUTED });
  y -= 14;

  page.drawText(companyName || contactName || "Client", { x: margin, y, size: 10, font: fontBold, color: INK });
  page.drawText(`Date: ${quotation.created_at.slice(0, 10)}`, { x: colRight, y, size: 9, font: fontRegular, color: INK });
  y -= 13;
  if (contactName && companyName) {
    page.drawText(`Attn: ${contactName}`, { x: margin, y, size: 9, font: fontRegular, color: MUTED });
  } else if (contactEmail) {
    page.drawText(contactEmail, { x: margin, y, size: 9, font: fontRegular, color: MUTED });
  }
  page.drawText(`Valid until: ${quotation.valid_until ?? "As agreed"}`, { x: colRight, y, size: 9, font: fontRegular, color: INK });
  y -= 13;
  if (contactEmail && contactName && companyName) {
    page.drawText(contactEmail, { x: margin, y, size: 9, font: fontRegular, color: MUTED });
  }
  page.drawText(`Currency: ${quotation.currency}`, { x: colRight, y, size: 9, font: fontRegular, color: INK });
  y -= 22;

  const drawSection = (heading: string, body: string) => {
    if (!body.trim()) return;
    ensureSpace(44);
    page.drawText(heading.toUpperCase(), { x: margin, y, size: 8, font: fontBold, color: BURGUNDY });
    y -= 13;
    for (const line of wrapText(body, 96)) {
      ensureSpace(14);
      if (line === "") {
        y -= 6;
      } else {
        page.drawText(line, { x: margin, y, size: 9, font: fontRegular, color: INK });
        y -= 12;
      }
    }
    y -= 8;
  };

  drawSection("Executive Summary", quotation.executive_summary);
  drawSection("Scope of Work", quotation.scope_of_work);

  if (Array.isArray(quotation.deliverables) && quotation.deliverables.length > 0) {
    drawSection("Deliverables", quotation.deliverables.map((d) => `- ${d}`).join("\n"));
  }

  // Line Items Table
  ensureSpace(64);
  page.drawText("ITEMIZED PRICING", { x: margin, y, size: 8, font: fontBold, color: BURGUNDY });
  y -= 12;

  const colItem = margin + 4;
  const colQty = 335;
  const colUnit = 395;
  const colTotal = 475;

  page.drawRectangle({ x: margin, y: y - 16, width: pageWidth - margin * 2, height: 20, color: CREAM });
  page.drawText("Description", { x: colItem, y: y - 10, size: 8.5, font: fontBold, color: BURGUNDY });
  page.drawText("Qty", { x: colQty, y: y - 10, size: 8.5, font: fontBold, color: BURGUNDY });
  page.drawText("Unit Price", { x: colUnit, y: y - 10, size: 8.5, font: fontBold, color: BURGUNDY });
  page.drawText("Line Total", { x: colTotal, y: y - 10, size: 8.5, font: fontBold, color: BURGUNDY });
  y -= 26;

  for (const item of items) {
    const descLines = item.description ? wrapText(item.description, 52) : [];
    const rowHeight = 16 + descLines.length * 10 + 8;
    ensureSpace(rowHeight);

    page.drawText(item.title.slice(0, 56), { x: colItem, y, size: 9, font: fontBold, color: INK });
    page.drawText(`${item.quantity} ${item.unit_label}`, { x: colQty, y, size: 8.5, font: fontRegular, color: INK });
    page.drawText(formatMoneyMinor(item.unit_price_minor, quotation.currency), { x: colUnit, y, size: 8.5, font: fontRegular, color: INK });
    page.drawText(formatMoneyMinor(item.line_total_minor, quotation.currency), { x: colTotal, y, size: 8.5, font: fontBold, color: INK });
    y -= 12;

    for (const dl of descLines) {
      page.drawText(dl, { x: colItem, y, size: 7.5, font: fontRegular, color: MUTED });
      y -= 10;
    }

    page.drawLine({
      start: { x: margin, y: y + 3 },
      end: { x: pageWidth - margin, y: y + 3 },
      thickness: 0.5,
      color: BORDER,
    });
    y -= 10;
  }

  // Deterministic Totals Box
  ensureSpace(96);
  y -= 6;
  const totalsX = 360;
  const drawTotalRow = (label: string, val: string, bold = false) => {
    page.drawText(label, { x: totalsX, y, size: bold ? 10.5 : 9, font: bold ? fontBold : fontRegular, color: bold ? BURGUNDY : MUTED });
    page.drawText(val, { x: 465, y, size: bold ? 10.5 : 9, font: bold ? fontBold : fontRegular, color: bold ? BURGUNDY : INK });
    y -= bold ? 18 : 14;
  };

  drawTotalRow("Subtotal", formatMoneyMinor(quotation.subtotal_minor, quotation.currency));
  if (quotation.discount_minor > 0) {
    drawTotalRow("Discount", `-${formatMoneyMinor(quotation.discount_minor, quotation.currency)}`);
  }
  if (quotation.tax_rate_bps > 0) {
    drawTotalRow(
      `Tax (${(quotation.tax_rate_bps / 100).toFixed(2)}%)`,
      formatMoneyMinor(quotation.tax_minor, quotation.currency),
    );
  }
  page.drawLine({ start: { x: totalsX, y: y + 8 }, end: { x: pageWidth - margin, y: y + 8 }, thickness: 1, color: BURGUNDY });
  drawTotalRow("TOTAL", formatMoneyMinor(quotation.total_minor, quotation.currency), true);
  y -= 8;

  if (Array.isArray(quotation.milestones) && quotation.milestones.length > 0) {
    drawSection("Milestones", quotation.milestones.map((m) => `- ${m.title}`).join("\n"));
  }
  drawSection("Payment Terms", quotation.payment_terms);
  drawSection("Assumptions & Exclusions", quotation.assumptions_and_exclusions);

  // Footer across all pages
  const pages = pdf.getPages();
  pages.forEach((p, idx) => {
    p.drawLine({ start: { x: margin, y: 38 }, end: { x: pageWidth - margin, y: 38 }, thickness: 0.5, color: BORDER });
    p.drawText(`${siteConfig.name} · ${siteConfig.location} · ${siteConfig.contact.email} · ${siteConfig.contact.phoneDisplay}`, {
      x: margin,
      y: 24,
      size: 7.5,
      font: fontRegular,
      color: MUTED,
    });
    p.drawText(`Page ${idx + 1} of ${pages.length}`, {
      x: pageWidth - margin - 55,
      y: 24,
      size: 7.5,
      font: fontRegular,
      color: MUTED,
    });
  });

  return pdf.save();
}

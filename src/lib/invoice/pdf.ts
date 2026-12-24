import { jsPDF } from "jspdf";
import { formatMoney, formatRate } from "@/lib/money";
import type { InvoiceTotals } from "@/lib/invoice/totals";

export type Party = {
  name: string;
  taxId: string;
  address: string;
  email: string;
};

export type InvoiceDocument = {
  number: string;
  date: string;
  issuer: Party;
  client: Party;
  notes: string;
  logoDataUrl: string | null;
  totals: InvoiceTotals;
  watermark: boolean;
};

export function buildInvoicePdf(invoice: InvoiceDocument): jsPDF {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const left = 16;
  let y = 18;

  if (invoice.logoDataUrl) {
    try {
      doc.addImage(invoice.logoDataUrl, "PNG", left, y, 28, 28);
    } catch {
      try {
        doc.addImage(invoice.logoDataUrl, "JPEG", left, y, 28, 28);
      } catch {
        // Si el logo no es PNG/JPEG, se omite.
      }
    }
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("FACTURA", 194, y + 8, { align: "right" });
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(`N.º ${invoice.number}`, 194, y + 16, { align: "right" });
  doc.text(`Fecha: ${invoice.date}`, 194, y + 22, { align: "right" });

  y = 52;
  doc.setFont("helvetica", "bold");
  doc.text("Emisor", left, y);
  doc.text("Cliente", 110, y);
  doc.setFont("helvetica", "normal");
  y += 6;
  const issuerLines = [
    invoice.issuer.name,
    invoice.issuer.taxId,
    invoice.issuer.address,
    invoice.issuer.email,
  ].filter(Boolean);
  const clientLines = [
    invoice.client.name,
    invoice.client.taxId,
    invoice.client.address,
    invoice.client.email,
  ].filter(Boolean);
  issuerLines.forEach((line, index) => doc.text(line, left, y + index * 5));
  clientLines.forEach((line, index) => doc.text(line, 110, y + index * 5));

  y += Math.max(issuerLines.length, clientLines.length) * 5 + 10;
  doc.setFont("helvetica", "bold");
  doc.text("Descripción", left, y);
  doc.text("Cant.", 118, y);
  doc.text("Precio", 140, y);
  doc.text("IVA", 164, y);
  doc.text("Importe", 194, y, { align: "right" });
  doc.setFont("helvetica", "normal");
  y += 3;
  doc.line(left, y, 194, y);
  y += 6;

  for (const line of invoice.totals.lines) {
    const description = doc.splitTextToSize(line.description || "Concepto", 90);
    doc.text(description, left, y);
    doc.text(String(line.quantity), 118, y);
    doc.text(formatMoney(line.unitPriceCents), 140, y);
    doc.text(formatRate(line.ivaRate), 164, y);
    doc.text(formatMoney(line.baseCents), 194, y, { align: "right" });
    y += Math.max(description.length, 1) * 5 + 2;
  }

  y += 4;
  doc.line(120, y, 194, y);
  y += 7;
  const rows: Array<[string, string]> = [
    ["Base imponible", formatMoney(invoice.totals.baseCents)],
    ...invoice.totals.ivaByRate.map(
      (item) =>
        [`IVA ${formatRate(item.rate)}`, formatMoney(item.ivaCents)] as [string, string],
    ),
  ];
  if (invoice.totals.recargoCents > 0) {
    rows.push(["Recargo de equivalencia", formatMoney(invoice.totals.recargoCents)]);
  }
  if (invoice.totals.irpfCents > 0) {
    rows.push([
      `Retención IRPF ${formatRate(invoice.totals.irpfRate)}`,
      `-${formatMoney(invoice.totals.irpfCents)}`,
    ]);
  }
  rows.push(["Total", formatMoney(invoice.totals.totalCents)]);

  for (const [label, value] of rows) {
    doc.text(label, 120, y);
    doc.text(value, 194, y, { align: "right" });
    y += 6;
  }

  if (invoice.notes.trim()) {
    y += 6;
    doc.setFont("helvetica", "bold");
    doc.text("Notas", left, y);
    doc.setFont("helvetica", "normal");
    y += 6;
    doc.text(doc.splitTextToSize(invoice.notes, 178), left, y);
  }

  if (invoice.watermark) {
    doc.setTextColor(180);
    doc.setFontSize(28);
    doc.text("Hecho con ClaraViva", 105, 160, {
      align: "center",
      angle: 32,
    });
    doc.setTextColor(0);
  }

  return doc;
}

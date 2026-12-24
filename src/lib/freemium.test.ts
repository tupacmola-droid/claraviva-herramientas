import { describe, expect, it } from "vitest";
import {
  canCreateInvoice,
  canExportQr,
  canUse,
  historyLimit,
} from "@/lib/freemium";

describe("freemium", () => {
  it("limita a 3 facturas en el plan gratuito", () => {
    expect(canCreateInvoice("free", 2)).toBe(true);
    expect(canCreateInvoice("free", 3)).toBe(false);
    expect(canCreateInvoice("pro", 30)).toBe(true);
  });

  it("reserva SVG, CSV y clientes guardados para Pro", () => {
    expect(canExportQr("free", "png")).toBe(true);
    expect(canExportQr("free", "svg")).toBe(false);
    expect(canExportQr("pro", "svg")).toBe(true);
    expect(canUse("free", "csvExport")).toBe(false);
    expect(canUse("pro", "savedClients")).toBe(true);
    expect(canUse("free", "invoiceWatermark")).toBe(true);
    expect(canUse("pro", "invoiceWatermark")).toBe(false);
  });

  it("guarda más historial en Pro", () => {
    expect(historyLimit("free")).toBe(3);
    expect(historyLimit("pro")).toBe(50);
  });
});

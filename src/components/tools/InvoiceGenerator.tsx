"use client";

import { useEffect, useMemo, useState } from "react";
import { UpgradeHint } from "@/components/tools/UpgradeHint";
import { useLicense } from "@/components/providers/AppProviders";
import {
  Field,
  PrimaryButton,
  SecondaryButton,
  Select,
  FileInput,
  TextInput,
} from "@/components/ui/Fields";
import { downloadTextFile, toCsv } from "@/lib/csv";
import { canCreateInvoice, canUse, invoiceLimit } from "@/lib/freemium";
import { buildInvoicePdf, type Party } from "@/lib/invoice/pdf";
import {
  calculateInvoiceTotals,
  type InvoiceLineInput,
} from "@/lib/invoice/totals";
import { formatMoney, formatRate, parseDecimalInput, parseEuroInput } from "@/lib/money";
import { deleteItem, getAll, putItem, readLocal, writeLocal } from "@/lib/storage/db";
import {
  IRPF_RATES,
  IVA_RATES,
  type IrpfRate,
  type IvaRate,
} from "@/lib/tax/rates";

type LineDraft = {
  id: string;
  description: string;
  quantity: string;
  unitPrice: string;
  ivaRate: IvaRate;
};

type SavedInvoice = {
  id: string;
  number: string;
  date: string;
  totalCents: number;
  clientName: string;
};

type SavedClient = Party & { id: string };
type SavedProduct = {
  id: string;
  name: string;
  unitPriceCents: number;
  ivaRate: IvaRate;
};

const emptyParty = (): Party => ({
  name: "",
  taxId: "",
  address: "",
  email: "",
});

function newLine(id = "linea-1"): LineDraft {
  return {
    id,
    description: "",
    quantity: "1",
    unitPrice: "",
    ivaRate: 21,
  };
}

export function InvoiceGenerator() {
  const { plan } = useLicense();
  const [issuer, setIssuer] = useState<Party>(emptyParty);
  const [client, setClient] = useState<Party>(emptyParty);
  const [number, setNumber] = useState("2026-001");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [irpfRate, setIrpfRate] = useState<IrpfRate>(15);
  const [applyRecargo, setApplyRecargo] = useState(false);
  const [lines, setLines] = useState<LineDraft[]>([newLine()]);
  const [saved, setSaved] = useState<SavedInvoice[]>([]);
  const [clients, setClients] = useState<SavedClient[]>([]);
  const [products, setProducts] = useState<SavedProduct[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const storedIssuer = readLocal<Party | null>("claraviva.issuer", null);
    if (storedIssuer) queueMicrotask(() => setIssuer(storedIssuer));
    queueMicrotask(() => {
      setDate((current) => current || new Date().toISOString().slice(0, 10));
    });
    void getAll<SavedInvoice>("invoices").then((items) =>
      setSaved(items.sort((a, b) => b.date.localeCompare(a.date))),
    );
    if (canUse(plan, "savedClients")) {
      void getAll<SavedClient>("clients").then(setClients);
    }
    if (canUse(plan, "savedProducts")) {
      void getAll<SavedProduct>("products").then(setProducts);
    }
  }, [plan]);

  const parsedLines: InvoiceLineInput[] = useMemo(
    () =>
      lines.map((line) => ({
        description: line.description,
        quantity: parseDecimalInput(line.quantity) ?? 0,
        unitPriceCents: parseEuroInput(line.unitPrice) ?? 0,
        ivaRate: line.ivaRate,
      })),
    [lines],
  );

  const totals = useMemo(
    () => calculateInvoiceTotals(parsedLines, { irpfRate, applyRecargo }),
    [parsedLines, irpfRate, applyRecargo],
  );

  function updateLine(id: string, patch: Partial<LineDraft>) {
    setLines((current) =>
      current.map((line) => (line.id === id ? { ...line, ...patch } : line)),
    );
  }

  function downloadPdf() {
    const downloads = readLocal<number>("claraviva.invoiceDownloads", 0);
    if (plan === "free" && downloads >= 3) {
      setMessage(
        "El modo gratuito permite generar 3 facturas en PDF. Pasa a Pro para seguir.",
      );
      return;
    }
    const doc = buildInvoicePdf({
      number,
      date,
      issuer,
      client,
      notes,
      logoDataUrl,
      totals,
      watermark: canUse(plan, "invoiceWatermark"),
    });
    doc.save(`factura-${number || "claraviva"}.pdf`);
    if (plan === "free") {
      writeLocal("claraviva.invoiceDownloads", downloads + 1);
    }
  }

  async function saveInvoice() {
    if (!canCreateInvoice(plan, saved.length)) {
      setMessage(
        `El modo gratuito permite guardar ${invoiceLimit("free")} facturas. Pasa a Pro para seguir guardando.`,
      );
      return;
    }
    writeLocal("claraviva.issuer", issuer);
    const item: SavedInvoice = {
      id: crypto.randomUUID(),
      number,
      date,
      totalCents: totals.totalCents,
      clientName: client.name,
    };
    await putItem("invoices", item);
    setSaved((current) => [item, ...current]);
    setMessage("Factura guardada en este dispositivo.");
  }

  async function saveClient() {
    if (!canUse(plan, "savedClients") || !client.name.trim()) return;
    const item: SavedClient = { ...client, id: crypto.randomUUID() };
    await putItem("clients", item);
    setClients((current) => [item, ...current]);
  }

  async function saveProductFromLine(line: LineDraft) {
    if (!canUse(plan, "savedProducts")) return;
    const unitPriceCents = parseEuroInput(line.unitPrice);
    if (!line.description.trim() || unitPriceCents === null) return;
    const item: SavedProduct = {
      id: crypto.randomUUID(),
      name: line.description.trim(),
      unitPriceCents,
      ivaRate: line.ivaRate,
    };
    await putItem("products", item);
    setProducts((current) => [item, ...current]);
  }

  function exportCsv() {
    if (!canUse(plan, "csvExport")) return;
    downloadTextFile(
      `factura-${number}.csv`,
      toCsv([
        ["Descripcion", "Cantidad", "Precio", "IVA", "Base"],
        ...totals.lines.map((line) => [
          line.description,
          line.quantity,
          formatMoney(line.unitPriceCents),
          formatRate(line.ivaRate),
          formatMoney(line.baseCents),
        ]),
        ["Total", "", "", "", formatMoney(totals.totalCents)],
      ]),
      "text/csv;charset=utf-8",
    );
  }

  return (
    <div className="space-y-6">
      <p className="rounded-2xl bg-warn-soft px-4 py-3 text-sm leading-6 text-warn">
        Este generador no sustituye un software de facturación certificado. No está
        adaptado a Verifactu ni a la factura electrónica obligatoria. Úsalo como
        ayuda y revisa los requisitos vigentes antes de emitir facturas.
      </p>

      <div className="grid gap-4 rounded-3xl border border-line bg-white p-5 md:grid-cols-2">
        <PartyFields title="Tus datos" value={issuer} onChange={setIssuer} />
        <PartyFields title="Datos del cliente" value={client} onChange={setClient} />
        <Field label="Número de factura">
          <TextInput value={number} onChange={(e) => setNumber(e.target.value)} />
        </Field>
        <Field label="Fecha">
          <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field
          label="Logo"
          hint={canUse(plan, "invoiceLogo") ? "PNG o JPG" : "Disponible en Pro"}
        >
          <FileInput
            accept="image/png,image/jpeg"
            disabled={!canUse(plan, "invoiceLogo")}
            buttonLabel="Elegir logo"
            onFile={(file) => {
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => setLogoDataUrl(String(reader.result));
              reader.readAsDataURL(file);
            }}
          />
        </Field>
        <Field label="Retención de IRPF">
          <Select
            value={irpfRate}
            onChange={(e) => setIrpfRate(Number(e.target.value) as IrpfRate)}
          >
            {IRPF_RATES.map((rate) => (
              <option key={rate} value={rate}>
                {formatRate(rate)}
              </option>
            ))}
          </Select>
        </Field>
        <label className="flex items-center gap-3 text-sm md:col-span-2">
          <input
            type="checkbox"
            className="h-5 w-5"
            checked={applyRecargo}
            onChange={(e) => setApplyRecargo(e.target.checked)}
          />
          Aplicar recargo de equivalencia
        </label>
      </div>

      {canUse(plan, "savedClients") ? (
        <section className="rounded-3xl border border-line bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl text-ink">Clientes guardados</h2>
            <SecondaryButton type="button" onClick={() => void saveClient()}>
              Guardar cliente actual
            </SecondaryButton>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {clients.map((item) => (
              <button
                key={item.id}
                type="button"
                className="rounded-full bg-brand-soft px-3 py-2 text-sm font-semibold"
                onClick={() => setClient(item)}
              >
                {item.name}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-4 rounded-3xl border border-line bg-white p-5">
        <h2 className="font-display text-xl text-ink">Líneas</h2>
        {lines.map((line) => (
          <div key={line.id} className="grid gap-3 rounded-2xl bg-brand-soft/40 p-3 md:grid-cols-12">
            <div className="md:col-span-5">
              <Field label="Descripción">
                <TextInput
                  value={line.description}
                  onChange={(e) => updateLine(line.id, { description: e.target.value })}
                />
              </Field>
            </div>
            <div className="md:col-span-2">
              <Field label="Cantidad">
                <TextInput
                  inputMode="decimal"
                  value={line.quantity}
                  onChange={(e) => updateLine(line.id, { quantity: e.target.value })}
                />
              </Field>
            </div>
            <div className="md:col-span-2">
              <Field label="Precio (€)">
                <TextInput
                  inputMode="decimal"
                  value={line.unitPrice}
                  onChange={(e) => updateLine(line.id, { unitPrice: e.target.value })}
                />
              </Field>
            </div>
            <div className="md:col-span-2">
              <Field label="IVA">
                <Select
                  value={line.ivaRate}
                  onChange={(e) =>
                    updateLine(line.id, { ivaRate: Number(e.target.value) as IvaRate })
                  }
                >
                  {IVA_RATES.map((rate) => (
                    <option key={rate} value={rate}>
                      {formatRate(rate)}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <div className="flex items-end md:col-span-1">
              <SecondaryButton
                type="button"
                className="w-full"
                onClick={() =>
                  setLines((current) => current.filter((item) => item.id !== line.id))
                }
                disabled={lines.length === 1}
              >
                Quitar
              </SecondaryButton>
            </div>
            {canUse(plan, "savedProducts") ? (
              <div className="md:col-span-12">
                <SecondaryButton type="button" onClick={() => void saveProductFromLine(line)}>
                  Guardar como producto
                </SecondaryButton>
              </div>
            ) : null}
          </div>
        ))}
        {products.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {products.map((product) => (
              <button
                key={product.id}
                type="button"
                className="rounded-full border border-line px-3 py-2 text-sm"
                onClick={() =>
                  setLines((current) => [
                    ...current,
                    {
                      id: `linea-${Date.now()}`,
                      description: product.name,
                      quantity: "1",
                      unitPrice: (product.unitPriceCents / 100).toFixed(2).replace(".", ","),
                      ivaRate: product.ivaRate,
                    },
                  ])
                }
              >
                Añadir {product.name}
              </button>
            ))}
          </div>
        ) : null}
        <SecondaryButton type="button" onClick={() => setLines((current) => [...current, newLine(`linea-${Date.now()}`)])}>
          Añadir línea
        </SecondaryButton>
      </section>

      <section className="rounded-3xl border border-line bg-white p-5">
        <h2 className="font-display text-xl text-ink">Totales</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between"><dt>Base</dt><dd>{formatMoney(totals.baseCents)}</dd></div>
          <div className="flex justify-between"><dt>IVA</dt><dd>{formatMoney(totals.ivaCents)}</dd></div>
          <div className="flex justify-between"><dt>Recargo</dt><dd>{formatMoney(totals.recargoCents)}</dd></div>
          <div className="flex justify-between"><dt>IRPF</dt><dd>− {formatMoney(totals.irpfCents)}</dd></div>
          <div className="flex justify-between text-lg font-bold"><dt>Total</dt><dd>{formatMoney(totals.totalCents)}</dd></div>
        </dl>
        <Field label="Notas">
          <TextInput value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
        <div className="mt-4 flex flex-wrap gap-2">
          <PrimaryButton type="button" onClick={downloadPdf}>
            Descargar PDF
          </PrimaryButton>
          <SecondaryButton type="button" onClick={() => void saveInvoice()}>
            Guardar en este dispositivo
          </SecondaryButton>
          <SecondaryButton
            type="button"
            onClick={exportCsv}
            disabled={!canUse(plan, "csvExport")}
          >
            Exportar CSV
          </SecondaryButton>
        </div>
        {message ? <p className="mt-3 text-sm text-brand-dark">{message}</p> : null}
        <div className="mt-3">
          <UpgradeHint>
            En el modo gratuito el PDF lleva la marca «Hecho con ClaraViva» y puedes
            guardar hasta 3 facturas. Pro quita la marca y añade clientes, productos y CSV.
          </UpgradeHint>
        </div>
      </section>

      <section className="rounded-3xl border border-line bg-white p-5">
        <h2 className="font-display text-xl text-ink">Facturas guardadas</h2>
        {saved.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No hay facturas guardadas.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {saved.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 rounded-xl bg-brand-soft/40 px-3 py-2">
                <span>
                  {item.number} · {item.clientName || "Sin cliente"} · {formatMoney(item.totalCents)}
                </span>
                <button
                  type="button"
                  className="font-semibold text-brand-dark"
                  onClick={() => {
                    void deleteItem("invoices", item.id).then(() =>
                      setSaved((current) => current.filter((invoice) => invoice.id !== item.id)),
                    );
                  }}
                >
                  Borrar
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function PartyFields({
  title,
  value,
  onChange,
}: {
  title: string;
  value: Party;
  onChange: (value: Party) => void;
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="font-display text-lg text-ink">{title}</legend>
      <Field label="Nombre o razón social">
        <TextInput value={value.name} onChange={(e) => onChange({ ...value, name: e.target.value })} />
      </Field>
      <Field label="NIF">
        <TextInput value={value.taxId} onChange={(e) => onChange({ ...value, taxId: e.target.value })} />
      </Field>
      <Field label="Dirección">
        <TextInput value={value.address} onChange={(e) => onChange({ ...value, address: e.target.value })} />
      </Field>
      <Field label="Email">
        <TextInput value={value.email} onChange={(e) => onChange({ ...value, email: e.target.value })} />
      </Field>
    </fieldset>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { UpgradeHint } from "@/components/tools/UpgradeHint";
import { useLicense } from "@/components/providers/AppProviders";
import {
  Field,
  PrimaryButton,
  SecondaryButton,
  Select,
  TextInput,
} from "@/components/ui/Fields";
import { downloadTextFile, toCsv } from "@/lib/csv";
import { canUse, historyLimit } from "@/lib/freemium";
import { formatMoney, formatRate, parseEuroInput } from "@/lib/money";
import { deleteItem, getAll, putItem } from "@/lib/storage/db";
import { calculateFromBase, calculateFromTotal } from "@/lib/tax/calculate";
import {
  IRPF_RATE_HELP,
  IRPF_RATES,
  IVA_RATE_HELP,
  IVA_RATES,
  TAX_YEAR_LABEL,
  recargoForIva,
  type IrpfRate,
  type IvaRate,
} from "@/lib/tax/rates";

type HistoryItem = {
  id: string;
  createdAt: string;
  mode: "base" | "total";
  summary: string;
  totalCents: number;
};

export function IvaCalculator() {
  const { plan } = useLicense();
  const [mode, setMode] = useState<"base" | "total">("base");
  const [amount, setAmount] = useState("1000");
  const [ivaRate, setIvaRate] = useState<IvaRate>(21);
  const [irpfRate, setIrpfRate] = useState<IrpfRate>(15);
  const [applyRecargo, setApplyRecargo] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void getAll<HistoryItem>("history").then((items) => {
      setHistory(
        items
          .filter((item) => item.id.startsWith("iva-"))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      );
    });
  }, []);

  const result = useMemo(() => {
    const cents = parseEuroInput(amount);
    if (cents === null) return null;
    try {
      return mode === "base"
        ? calculateFromBase(cents, { ivaRate, irpfRate, applyRecargo })
        : calculateFromTotal(cents, { ivaRate, irpfRate, applyRecargo });
    } catch {
      return null;
    }
  }, [amount, mode, ivaRate, irpfRate, applyRecargo]);

  async function saveHistory() {
    if (!result) {
      setError("Introduce un importe válido.");
      return;
    }
    setError(null);
    const item: HistoryItem = {
      id: `iva-${Date.now()}`,
      createdAt: new Date().toISOString(),
      mode,
      summary: `Base ${formatMoney(result.baseCents)} · Total ${formatMoney(result.totalCents)}`,
      totalCents: result.totalCents,
    };
    await putItem("history", item);
    const next = [item, ...history].slice(0, historyLimit(plan));
    const overflow = [item, ...history].slice(historyLimit(plan));
    for (const old of overflow) {
      await deleteItem("history", old.id);
    }
    setHistory(next);
  }

  function exportCsv() {
    if (!canUse(plan, "csvExport") || !result) return;
    const csv = toCsv([
      ["Concepto", "Importe"],
      ["Base", formatMoney(result.baseCents)],
      ["IVA", formatMoney(result.ivaCents)],
      ["Recargo", formatMoney(result.recargoCents)],
      ["IRPF", formatMoney(result.irpfCents)],
      ["Total", formatMoney(result.totalCents)],
    ]);
    downloadTextFile("calculo-iva-irpf.csv", csv, "text/csv;charset=utf-8");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <form
        className="space-y-4 rounded-3xl border border-line bg-white p-5"
        onSubmit={(event) => {
          event.preventDefault();
          void saveHistory();
        }}
      >
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-ink">Calcular desde</legend>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className={`min-h-12 rounded-xl px-3 text-sm font-bold ${mode === "base" ? "bg-brand text-white" : "bg-brand-soft text-brand-dark"}`}
              onClick={() => setMode("base")}
            >
              La base
            </button>
            <button
              type="button"
              className={`min-h-12 rounded-xl px-3 text-sm font-bold ${mode === "total" ? "bg-brand text-white" : "bg-brand-soft text-brand-dark"}`}
              onClick={() => setMode("total")}
            >
              El total
            </button>
          </div>
        </fieldset>
        <Field
          label={mode === "base" ? "Base imponible (€)" : "Total de la factura (€)"}
        >
          <TextInput
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
          />
        </Field>
        <Field label={`Tipo de IVA (${TAX_YEAR_LABEL})`} hint={IVA_RATE_HELP[ivaRate]}>
          <Select
            value={ivaRate}
            onChange={(event) => setIvaRate(Number(event.target.value) as IvaRate)}
          >
            {IVA_RATES.map((rate) => (
              <option key={rate} value={rate}>
                {formatRate(rate)} · {IVA_RATE_HELP[rate]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Retención de IRPF" hint={IRPF_RATE_HELP[irpfRate]}>
          <Select
            value={irpfRate}
            onChange={(event) => setIrpfRate(Number(event.target.value) as IrpfRate)}
          >
            {IRPF_RATES.map((rate) => (
              <option key={rate} value={rate}>
                {formatRate(rate)} · {IRPF_RATE_HELP[rate]}
              </option>
            ))}
          </Select>
        </Field>
        <label className="flex items-start gap-3 rounded-2xl bg-brand-soft/60 p-3 text-sm">
          <input
            type="checkbox"
            className="mt-1 h-5 w-5"
            checked={applyRecargo}
            onChange={(event) => setApplyRecargo(event.target.checked)}
          />
          <span>
            Aplicar recargo de equivalencia ({formatRate(recargoForIva(ivaRate))} con
            IVA del {formatRate(ivaRate)}). Suele usarse al vender bienes a un
            comercio minorista en ese régimen.
          </span>
        </label>
        {error ? <p className="text-sm text-warn">{error}</p> : null}
        <div className="flex flex-wrap gap-2">
          <PrimaryButton type="submit">Guardar en el historial</PrimaryButton>
          <SecondaryButton
            type="button"
            onClick={exportCsv}
            disabled={!canUse(plan, "csvExport")}
          >
            Exportar CSV
          </SecondaryButton>
        </div>
        <UpgradeHint>
          El modo gratuito guarda los 3 últimos cálculos. Pro guarda más historial y
          exporta CSV.
        </UpgradeHint>
      </form>

      <div className="space-y-4">
        <section className="rounded-3xl border border-line bg-white p-5">
          <h2 className="font-display text-xl text-ink">Resultado</h2>
          {result ? (
            <dl className="mt-4 space-y-2 text-sm">
              <Row label="Base imponible" value={formatMoney(result.baseCents)} />
              <Row
                label={`IVA ${formatRate(result.ivaRate)}`}
                value={formatMoney(result.ivaCents)}
              />
              <Row
                label={`Recargo ${formatRate(result.recargoRate)}`}
                value={formatMoney(result.recargoCents)}
              />
              <Row
                label={`Retención IRPF ${formatRate(result.irpfRate)}`}
                value={`− ${formatMoney(result.irpfCents)}`}
              />
              <Row label="Total a cobrar" value={formatMoney(result.totalCents)} strong />
            </dl>
          ) : (
            <p className="mt-3 text-sm text-muted">Introduce un importe para calcular.</p>
          )}
          <p className="mt-4 rounded-2xl bg-warn-soft px-3 py-2 text-xs leading-5 text-warn">
            Cálculo orientativo, no es asesoramiento fiscal. Tipos de IVA {TAX_YEAR_LABEL}{" "}
            en territorio común: 21 %, 10 %, 4 % y 0 %. Canarias, Ceuta y Melilla
            usan IGIC o IPSI.
          </p>
        </section>
        <section className="rounded-3xl border border-line bg-white p-5">
          <h2 className="font-display text-xl text-ink">Historial en este dispositivo</h2>
          {history.length === 0 ? (
            <p className="mt-2 text-sm text-muted">Todavía no hay cálculos guardados.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {history.map((item) => (
                <li key={item.id} className="rounded-xl bg-brand-soft/50 px-3 py-2">
                  {item.summary}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line/70 py-2 last:border-0">
      <dt className="text-muted">{label}</dt>
      <dd className={strong ? "text-lg font-bold text-ink" : "font-semibold"}>{value}</dd>
    </div>
  );
}

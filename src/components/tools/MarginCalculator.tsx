"use client";

import { useEffect, useMemo, useState } from "react";
import { ProBadge } from "@/components/monetization/ProBadge";
import { UpgradeHint } from "@/components/tools/UpgradeHint";
import { useLicense } from "@/components/providers/AppProviders";
import {
  Field,
  PrimaryButton,
  Select,
  TextInput,
} from "@/components/ui/Fields";
import { downloadTextFile, toCsv } from "@/lib/csv";
import { canUse } from "@/lib/freemium";
import { formatMoney, formatRate, parseDecimalInput, parseEuroInput } from "@/lib/money";
import { calculateBreakEven, priceFromCost, type MarginMode } from "@/lib/pricing/margins";
import { IVA_RATES, type IvaRate } from "@/lib/tax/rates";
import { getAll, putItem } from "@/lib/storage/db";

type SavedProduct = {
  id: string;
  name: string;
  costCents: number;
  priceWithoutVatCents: number;
};

export function MarginCalculator() {
  const { plan } = useLicense();
  const [cost, setCost] = useState("10");
  const [mode, setMode] = useState<MarginMode>("margin");
  const [percent, setPercent] = useState("30");
  const [ivaRate, setIvaRate] = useState<IvaRate>(21);
  const [fixedCosts, setFixedCosts] = useState("1000");
  const [variableCost, setVariableCost] = useState("10");
  const [productName, setProductName] = useState("");
  const [products, setProducts] = useState<SavedProduct[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!canUse(plan, "savedProducts")) return;
    void getAll<SavedProduct>("products").then(setProducts);
  }, [plan]);

  const price = useMemo(() => {
    const costCents = parseEuroInput(cost);
    const pct = parseDecimalInput(percent);
    if (costCents === null || pct === null) return null;
    try {
      return priceFromCost({ costCents, mode, percent: pct, ivaRate });
    } catch (err) {
      return err instanceof Error ? err.message : null;
    }
  }, [cost, mode, percent, ivaRate]);

  const breakEven = useMemo(() => {
    if (!canUse(plan, "breakEven") || !price || typeof price === "string") return null;
    const fixed = parseEuroInput(fixedCosts);
    const variable = parseEuroInput(variableCost);
    if (fixed === null || variable === null) return null;
    return calculateBreakEven({
      fixedCostsCents: fixed,
      pricePerUnitCents: price.priceWithoutVatCents,
      variableCostPerUnitCents: variable,
    });
  }, [plan, price, fixedCosts, variableCost]);

  async function saveProduct() {
    if (!canUse(plan, "savedProducts") || !price || typeof price === "string") return;
    if (!productName.trim()) {
      setError("Pon un nombre al producto.");
      return;
    }
    const item: SavedProduct = {
      id: crypto.randomUUID(),
      name: productName.trim(),
      costCents: price.costCents,
      priceWithoutVatCents: price.priceWithoutVatCents,
    };
    await putItem("products", item);
    setProducts((current) => [item, ...current]);
    setProductName("");
    setError(null);
  }

  function exportCsv() {
    if (!canUse(plan, "csvExport") || !price || typeof price === "string") return;
    downloadTextFile(
      "precios-margenes.csv",
      toCsv([
        ["Concepto", "Importe"],
        ["Coste", formatMoney(price.costCents)],
        ["Precio sin IVA", formatMoney(price.priceWithoutVatCents)],
        ["IVA", formatMoney(price.vatCents)],
        ["Precio con IVA", formatMoney(price.priceWithVatCents)],
        ["Beneficio", formatMoney(price.profitCents)],
      ]),
      "text/csv;charset=utf-8",
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="space-y-4 rounded-3xl border border-line bg-white p-5">
        <Field label="Coste (€)">
          <TextInput inputMode="decimal" value={cost} onChange={(e) => setCost(e.target.value)} />
        </Field>
        <Field label="Cómo defines el beneficio">
          <Select value={mode} onChange={(e) => setMode(e.target.value as MarginMode)}>
            <option value="margin">Margen sobre el precio de venta</option>
            <option value="markup">Markup sobre el coste</option>
          </Select>
        </Field>
        <Field
          label={mode === "margin" ? "Margen deseado (%)" : "Markup deseado (%)"}
          hint={
            mode === "margin"
              ? "Si el margen es 30 %, el beneficio es el 30 % del precio sin IVA."
              : "Si el markup es 25 %, sumas un 25 % al coste."
          }
        >
          <TextInput
            inputMode="decimal"
            value={percent}
            onChange={(e) => setPercent(e.target.value)}
          />
        </Field>
        <Field label="IVA del precio de venta">
          <Select
            value={ivaRate}
            onChange={(e) => setIvaRate(Number(e.target.value) as IvaRate)}
          >
            {IVA_RATES.map((rate) => (
              <option key={rate} value={rate}>
                {formatRate(rate)}
              </option>
            ))}
          </Select>
        </Field>
        <UpgradeHint>
          El modo gratuito calcula precio y margen. Pro añade punto de equilibrio,
          productos guardados y CSV.
        </UpgradeHint>
      </section>

      <section className="space-y-4 rounded-3xl border border-line bg-white p-5">
        <h2 className="font-display text-xl text-ink">Precio recomendado</h2>
        {price && typeof price !== "string" ? (
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt>Precio sin IVA</dt><dd className="font-bold">{formatMoney(price.priceWithoutVatCents)}</dd></div>
            <div className="flex justify-between"><dt>IVA</dt><dd>{formatMoney(price.vatCents)}</dd></div>
            <div className="flex justify-between"><dt>Precio con IVA</dt><dd className="font-bold">{formatMoney(price.priceWithVatCents)}</dd></div>
            <div className="flex justify-between"><dt>Beneficio</dt><dd>{formatMoney(price.profitCents)}</dd></div>
            <div className="flex justify-between"><dt>Margen real</dt><dd>{formatRate(Number(price.marginPercent.toFixed(2)))}</dd></div>
            <div className="flex justify-between"><dt>Markup real</dt><dd>{formatRate(Number(price.markupPercent.toFixed(2)))}</dd></div>
          </dl>
        ) : (
          <p className="text-sm text-warn">{typeof price === "string" ? price : "Revisa el coste y el porcentaje."}</p>
        )}
        <PrimaryButton type="button" onClick={exportCsv} disabled={!canUse(plan, "csvExport")}>
          Exportar CSV
        </PrimaryButton>
      </section>

      <section className="space-y-4 rounded-3xl border border-line bg-white p-5 lg:col-span-2">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-xl text-ink">Punto de equilibrio</h2>
          <ProBadge />
        </div>
        {canUse(plan, "breakEven") ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Costes fijos (€)">
                <TextInput value={fixedCosts} onChange={(e) => setFixedCosts(e.target.value)} />
              </Field>
              <Field label="Coste variable por unidad (€)">
                <TextInput value={variableCost} onChange={(e) => setVariableCost(e.target.value)} />
              </Field>
            </div>
            {breakEven?.units ? (
              <p className="text-sm leading-6">
                Necesitas vender <strong>{breakEven.units}</strong> unidades para cubrir
                los costes fijos. Eso supone {formatMoney(breakEven.revenueCents ?? 0)} sin
                IVA.
              </p>
            ) : (
              <p className="text-sm text-muted">
                El precio sin IVA tiene que ser mayor que el coste variable.
              </p>
            )}
            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <Field label="Guardar producto">
                <TextInput
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="Nombre del producto"
                />
              </Field>
              <PrimaryButton type="button" className="self-end" onClick={() => void saveProduct()}>
                Guardar
              </PrimaryButton>
            </div>
            {error ? <p className="text-sm text-warn">{error}</p> : null}
            {products.length > 0 ? (
              <ul className="space-y-2 text-sm">
                {products.map((product) => (
                  <li key={product.id} className="rounded-xl bg-brand-soft/50 px-3 py-2">
                    {product.name}: coste {formatMoney(product.costCents)} · precio{" "}
                    {formatMoney(product.priceWithoutVatCents)}
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        ) : (
          <p className="text-sm text-muted">
            El punto de equilibrio, los productos guardados y la exportación CSV
            forman parte del plan Pro.
          </p>
        )}
      </section>
    </div>
  );
}

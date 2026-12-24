"use client";

import { useState, type FormEvent } from "react";
import { useLicense } from "@/components/providers/AppProviders";
import { Field, PrimaryButton, SecondaryButton, TextInput } from "@/components/ui/Fields";

export function ActivateForm() {
  const { plan, commerce, activate, deactivate } = useLicense();
  const [licenseKey, setLicenseKey] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const error = await activate(licenseKey);
    setBusy(false);
    setMessage(error ?? "Pro activado en este dispositivo.");
  }

  if (!commerce.paymentsEnabled) {
    return (
      <p className="rounded-2xl bg-warn-soft px-4 py-3 text-sm leading-6 text-warn">
        Los pagos todavía no están configurados. No se puede activar Pro ni se
        realiza ningún cobro.
      </p>
    );
  }

  if (plan === "pro") {
    return (
      <div className="space-y-3 rounded-3xl border border-line bg-white p-5">
        <p className="font-semibold text-ink">Pro está activo en este dispositivo.</p>
        <SecondaryButton type="button" onClick={() => void deactivate()}>
          Desactivar en este dispositivo
        </SecondaryButton>
      </div>
    );
  }

  return (
    <form className="space-y-4 rounded-3xl border border-line bg-white p-5" onSubmit={onSubmit}>
      <Field label="Clave de licencia">
        <TextInput
          value={licenseKey}
          onChange={(event) => setLicenseKey(event.target.value)}
          autoComplete="off"
          required
        />
      </Field>
      <PrimaryButton type="submit" disabled={busy}>
        {busy ? "Comprobando…" : "Activar Pro"}
      </PrimaryButton>
      {message ? <p className="text-sm text-muted">{message}</p> : null}
    </form>
  );
}

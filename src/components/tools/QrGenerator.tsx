"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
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
import { canExportQr, canUse } from "@/lib/freemium";
import { buildQrPayload, type QrFields, type QrKind, type WifiAuth } from "@/lib/qr/payload";

const initialFields: QrFields = {
  kind: "url",
  url: "https://",
  text: "",
  whatsappPhone: "",
  whatsappMessage: "",
  wifiSsid: "",
  wifiPassword: "",
  wifiAuth: "WPA",
  wifiHidden: false,
  vcardName: "",
  vcardOrg: "",
  vcardPhone: "",
  vcardEmail: "",
  vcardUrl: "",
};

export function QrGenerator() {
  const { plan } = useLicense();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fields, setFields] = useState<QrFields>(initialFields);
  const [dark, setDark] = useState("#0f766e");
  const [light, setLight] = useState("#ffffff");
  const [logo, setLogo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const payload = useMemo(() => buildQrPayload(fields), [fields]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!payload) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    void QRCode.toCanvas(canvas, payload, {
      width: 280,
      margin: 2,
      errorCorrectionLevel: logo && canUse(plan, "qrLogo") ? "H" : "M",
      color: { dark, light },
    })
      .then(() => {
        if (!logo || !canUse(plan, "qrLogo")) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const image = new Image();
        image.onload = () => {
          const size = 64;
          const x = (canvas.width - size) / 2;
          const y = (canvas.height - size) / 2;
          ctx.fillStyle = light;
          ctx.fillRect(x - 4, y - 4, size + 8, size + 8);
          ctx.drawImage(image, x, y, size, size);
        };
        image.src = logo;
      })
      .catch(() => setError("No se ha podido generar el código QR."));
  }, [payload, dark, light, logo, plan]);

  function update<K extends keyof QrFields>(key: K, value: QrFields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  function downloadPng() {
    const canvas = canvasRef.current;
    if (!canvas || !payload) return;
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = "codigo-qr.png";
    link.click();
  }

  async function downloadSvg() {
    if (!canExportQr(plan, "svg") || !payload) return;
    const svg = await QRCode.toString(payload, {
      type: "svg",
      margin: 2,
      color: { dark, light },
    });
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "codigo-qr.svg";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="space-y-4 rounded-3xl border border-line bg-white p-5">
        <Field label="Tipo de código">
          <Select
            value={fields.kind}
            onChange={(event) => update("kind", event.target.value as QrKind)}
          >
            <option value="url">Enlace web</option>
            <option value="text">Texto</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="wifi">WiFi</option>
            <option value="vcard">Tarjeta de contacto</option>
          </Select>
        </Field>

        {fields.kind === "url" ? (
          <Field label="URL">
            <TextInput value={fields.url} onChange={(e) => update("url", e.target.value)} />
          </Field>
        ) : null}
        {fields.kind === "text" ? (
          <Field label="Texto">
            <TextInput value={fields.text} onChange={(e) => update("text", e.target.value)} />
          </Field>
        ) : null}
        {fields.kind === "whatsapp" ? (
          <>
            <Field label="Teléfono con prefijo" hint="Ejemplo: 34600111222">
              <TextInput
                value={fields.whatsappPhone}
                onChange={(e) => update("whatsappPhone", e.target.value)}
              />
            </Field>
            <Field label="Mensaje (opcional)">
              <TextInput
                value={fields.whatsappMessage}
                onChange={(e) => update("whatsappMessage", e.target.value)}
              />
            </Field>
          </>
        ) : null}
        {fields.kind === "wifi" ? (
          <>
            <Field label="Nombre de la red">
              <TextInput
                value={fields.wifiSsid}
                onChange={(e) => update("wifiSsid", e.target.value)}
              />
            </Field>
            <Field label="Contraseña">
              <TextInput
                value={fields.wifiPassword}
                onChange={(e) => update("wifiPassword", e.target.value)}
              />
            </Field>
            <Field label="Seguridad">
              <Select
                value={fields.wifiAuth}
                onChange={(e) => update("wifiAuth", e.target.value as WifiAuth)}
              >
                <option value="WPA">WPA/WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Sin contraseña</option>
              </Select>
            </Field>
          </>
        ) : null}
        {fields.kind === "vcard" ? (
          <>
            <Field label="Nombre">
              <TextInput
                value={fields.vcardName}
                onChange={(e) => update("vcardName", e.target.value)}
              />
            </Field>
            <Field label="Empresa">
              <TextInput
                value={fields.vcardOrg}
                onChange={(e) => update("vcardOrg", e.target.value)}
              />
            </Field>
            <Field label="Teléfono">
              <TextInput
                value={fields.vcardPhone}
                onChange={(e) => update("vcardPhone", e.target.value)}
              />
            </Field>
            <Field label="Email">
              <TextInput
                value={fields.vcardEmail}
                onChange={(e) => update("vcardEmail", e.target.value)}
              />
            </Field>
          </>
        ) : null}

        <div className="grid grid-cols-2 gap-3">
          <Field label="Color del código">
            <TextInput type="color" value={dark} onChange={(e) => setDark(e.target.value)} />
          </Field>
          <Field label="Color de fondo">
            <TextInput type="color" value={light} onChange={(e) => setLight(e.target.value)} />
          </Field>
        </div>

        <Field
          label="Logo en el centro"
          hint={canUse(plan, "qrLogo") ? "Opcional" : "Disponible en Pro"}
        >
          <FileInput
            accept="image/*"
            disabled={!canUse(plan, "qrLogo")}
            buttonLabel="Elegir logo"
            onFile={(file) => {
              if (!file) {
                setLogo(null);
                return;
              }
              const reader = new FileReader();
              reader.onload = () => setLogo(String(reader.result));
              reader.readAsDataURL(file);
            }}
          />
        </Field>
        <UpgradeHint>
          El modo gratuito descarga PNG. Pro añade SVG, logo y más control de marca.
        </UpgradeHint>
      </section>

      <section className="space-y-4 rounded-3xl border border-line bg-white p-5">
        <h2 className="font-display text-xl text-ink">Vista previa</h2>
        <div className="flex justify-center rounded-2xl bg-brand-soft/40 p-4">
          <canvas ref={canvasRef} width={280} height={280} aria-label="Código QR generado" />
        </div>
        {error ? <p className="text-sm text-warn">{error}</p> : null}
        <div className="flex flex-wrap gap-2">
          <PrimaryButton type="button" onClick={downloadPng} disabled={!payload}>
            Descargar PNG
          </PrimaryButton>
          <SecondaryButton
            type="button"
            onClick={() => void downloadSvg()}
            disabled={!payload || !canExportQr(plan, "svg")}
          >
            Descargar SVG
          </SecondaryButton>
        </div>
      </section>
    </div>
  );
}

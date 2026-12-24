export type QrKind = "url" | "text" | "whatsapp" | "wifi" | "vcard";

export type WifiAuth = "WPA" | "WEP" | "nopass";

export type QrFields = {
  kind: QrKind;
  url: string;
  text: string;
  whatsappPhone: string;
  whatsappMessage: string;
  wifiSsid: string;
  wifiPassword: string;
  wifiAuth: WifiAuth;
  wifiHidden: boolean;
  vcardName: string;
  vcardOrg: string;
  vcardPhone: string;
  vcardEmail: string;
  vcardUrl: string;
};

function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

function escapeVcard(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,");
}

export function normalizeUrl(raw: string): string {
  const value = raw.trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  return `https://${value}`;
}

export function normalizePhone(raw: string): string {
  return raw.replace(/[^\d]/g, "");
}

export function buildQrPayload(fields: QrFields): string {
  switch (fields.kind) {
    case "url":
      return normalizeUrl(fields.url);
    case "text":
      return fields.text.trim();
    case "whatsapp": {
      const phone = normalizePhone(fields.whatsappPhone);
      if (!phone) return "";
      const text = fields.whatsappMessage.trim();
      const query = text ? `?text=${encodeURIComponent(text)}` : "";
      return `https://wa.me/${phone}${query}`;
    }
    case "wifi": {
      const ssid = fields.wifiSsid.trim();
      if (!ssid) return "";
      const auth = fields.wifiAuth;
      const password =
        auth === "nopass" ? "" : escapeWifi(fields.wifiPassword);
      return `WIFI:T:${auth};S:${escapeWifi(ssid)};P:${password};H:${
        fields.wifiHidden ? "true" : "false"
      };;`;
    }
    case "vcard": {
      const name = fields.vcardName.trim();
      if (!name) return "";
      const lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `FN:${escapeVcard(name)}`,
      ];
      if (fields.vcardOrg.trim()) {
        lines.push(`ORG:${escapeVcard(fields.vcardOrg.trim())}`);
      }
      if (fields.vcardPhone.trim()) {
        lines.push(`TEL:${escapeVcard(fields.vcardPhone.trim())}`);
      }
      if (fields.vcardEmail.trim()) {
        lines.push(`EMAIL:${escapeVcard(fields.vcardEmail.trim())}`);
      }
      if (fields.vcardUrl.trim()) {
        lines.push(`URL:${escapeVcard(normalizeUrl(fields.vcardUrl))}`);
      }
      lines.push("END:VCARD");
      return lines.join("\n");
    }
    default:
      return "";
  }
}

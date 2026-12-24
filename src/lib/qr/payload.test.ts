import { describe, expect, it } from "vitest";
import { buildQrPayload } from "@/lib/qr/payload";

const empty = {
  url: "",
  text: "",
  whatsappPhone: "",
  whatsappMessage: "",
  wifiSsid: "",
  wifiPassword: "",
  wifiAuth: "WPA" as const,
  wifiHidden: false,
  vcardName: "",
  vcardOrg: "",
  vcardPhone: "",
  vcardEmail: "",
  vcardUrl: "",
};

describe("buildQrPayload", () => {
  it("añade https a una URL sin protocolo", () => {
    expect(
      buildQrPayload({ ...empty, kind: "url", url: "claraviva.example" }),
    ).toBe("https://claraviva.example");
  });

  it("construye un enlace de WhatsApp", () => {
    expect(
      buildQrPayload({
        ...empty,
        kind: "whatsapp",
        whatsappPhone: "+34 600 111 222",
        whatsappMessage: "Hola",
      }),
    ).toBe("https://wa.me/34600111222?text=Hola");
  });

  it("escapa el SSID de WiFi", () => {
    expect(
      buildQrPayload({
        ...empty,
        kind: "wifi",
        wifiSsid: "Cafe;Libre",
        wifiPassword: "clave",
      }),
    ).toBe("WIFI:T:WPA;S:Cafe\\;Libre;P:clave;H:false;;");
  });
});

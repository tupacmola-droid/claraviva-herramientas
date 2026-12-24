import { ImageResponse } from "next/og";
import { site } from "@/config/site";

export const alt = site.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "linear-gradient(135deg, #f0fdfa 0%, #dbeafe 100%)",
          color: "#0c4a6e",
        }}
      >
        <div style={{ fontSize: 28, color: "#0f766e" }}>ClaraViva</div>
        <div style={{ fontSize: 68, fontWeight: 700, marginTop: 16 }}>
          Herramientas para autónomos
        </div>
        <div style={{ fontSize: 32, marginTop: 24, color: "#4d6b72" }}>
          IVA e IRPF · Facturas PDF · Códigos QR · Precios y márgenes
        </div>
      </div>
    ),
    size,
  );
}

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** Image de partage commune (Open Graph), générée au build. */
function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

/** Polices embarquées dans l'image de partage (générée au build). */
async function loadFonts(): Promise<[Uint8Array, Uint8Array]> {
  const [regular, semibold] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/Geist-Regular.ttf")),
    readFile(join(process.cwd(), "assets/fonts/Geist-SemiBold.ttf")),
  ]);
  return [new Uint8Array(regular), new Uint8Array(semibold)];
}

export async function renderOgImage({ title, subtitle, label }: { title: string; subtitle?: string; label?: string }) {
  const [regular, semibold] = await loadFonts();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#F8FAFC",
          padding: "72px 80px",
          fontFamily: "Geist",
          color: "#0F172A",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 13,
              background: "#2563EB",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 36,
              fontWeight: 600,
            }}
          >
            ?
          </div>
          <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: -0.5 }}>Combien Vraiment ?</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {label ? <div style={{ fontSize: 26, color: "#1D4ED8" }}>{label}</div> : null}
          <div style={{ fontSize: 68, fontWeight: 600, letterSpacing: -2.5, lineHeight: 1.05, maxWidth: 980 }}>{title}</div>
          {subtitle ? <div style={{ fontSize: 30, color: "#475569", maxWidth: 940, lineHeight: 1.35 }}>{subtitle}</div> : null}
        </div>
        <div style={{ display: "flex", gap: 28, fontSize: 24, color: "#475569" }}>
          <span>Gratuit</span>
          <span>Sans inscription</span>
          <span>Calcul sur votre appareil</span>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Geist", data: toArrayBuffer(regular), weight: 400, style: "normal" },
        { name: "Geist", data: toArrayBuffer(semibold), weight: 600, style: "normal" },
      ],
    },
  );
}

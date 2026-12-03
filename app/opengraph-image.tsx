import { ImageResponse } from "next/og";
import { logoColours, logoGlyph } from "@/components/ui/logo-glyph";
import { siteName } from "@/lib/site";

export const alt = `${siteName} · Conversations at the speed of thought`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 80,
        background:
          "radial-gradient(ellipse 70% 80% at 50% 0%, #f1f2f6, #ffffff 70%)",
        color: "#0a0a0b",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 16,
            background: logoColours.tile,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
            {logoGlyph(logoColours.mark)}
          </svg>
        </div>
        <div style={{ fontSize: 40, fontWeight: 600 }}>{siteName}</div>
      </div>
      <div
        style={{
          marginTop: 48,
          fontSize: 76,
          fontWeight: 600,
          letterSpacing: -2,
          lineHeight: 1.05,
        }}
      >
        Conversations that move at the
      </div>
      <div
        style={{
          fontSize: 76,
          fontWeight: 600,
          letterSpacing: -2,
          color: "#8a8a93",
        }}
      >
        speed of thought
      </div>
      <div style={{ marginTop: 32, fontSize: 28, color: "#6b6b73" }}>
        Real-time direct messages and group chats.
      </div>
    </div>,
    size,
  );
}

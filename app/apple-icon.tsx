import { ImageResponse } from "next/og";
import { logoColours, logoGlyph } from "@/components/ui/logo-glyph";

export const size = { width: 192, height: 192 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: logoColours.tile,
      }}
    >
      <svg width="132" height="132" viewBox="0 0 24 24">
        {logoGlyph(logoColours.mark)}
      </svg>
    </div>,
    size,
  );
}

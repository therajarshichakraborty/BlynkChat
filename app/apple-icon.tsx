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
        background: "transparent",
      }}
    >
      <svg width="168" height="168" viewBox="2.6 2.6 19 19">
        {logoGlyph(logoColours.sindoor)}
      </svg>
    </div>,
    size,
  );
}

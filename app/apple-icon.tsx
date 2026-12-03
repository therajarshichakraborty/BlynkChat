import { ImageResponse } from "next/og";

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
        background: "#111113",
      }}
    >
      <svg width="132" height="132" viewBox="0 0 24 24">
        <path
          d="M4.5 11.5c0-4.14 3.36-7 7.5-7s7.5 2.86 7.5 7-3.36 7-7.5 7c-1.03 0-2-.17-2.88-.5L5 19.5l1.15-3.45A6.6 6.6 0 0 1 4.5 11.5Z"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="11.5" r="2.1" fill="#ffffff" />
      </svg>
    </div>,
    size,
  );
}

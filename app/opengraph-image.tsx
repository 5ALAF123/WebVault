import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "WebVault — Your Internet, Organized";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0b0b12 0%, #14121f 60%, #191430 100%)",
          color: "#f0eefc",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 96,
            height: 96,
            borderRadius: 24,
            background: "linear-gradient(to bottom, #8b7cff, #6d5ae0)",
            fontSize: 48,
          }}
        >
          🔒
        </div>
        <div style={{ marginTop: 40, fontSize: 72, fontWeight: 700, letterSpacing: -2 }}>
          WebVault
        </div>
        <div style={{ marginTop: 16, fontSize: 34, color: "#a89fd6" }}>
          Your entire internet, organized.
        </div>
      </div>
    ),
    size
  );
}

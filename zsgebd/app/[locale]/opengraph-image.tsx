import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "ZSGEBD conference";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", color: "white",
        background: "linear-gradient(135deg, #0b6e4f, #14213d)" }}>
        <div style={{ fontSize: 120, fontWeight: 700, color: "#f2b705" }}>ZSGEBD</div>
        <div style={{ fontSize: 48, marginTop: 20 }}>Share your ideas. Learn from each other.</div>
        <div style={{ fontSize: 34, marginTop: 40 }}>Free registration</div>
      </div>
    ),
    size,
  );
}

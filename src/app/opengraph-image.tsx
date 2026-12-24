import { ImageResponse } from "next/og";
import { ogOptions, ogSize } from "@/lib/og";
import { site } from "@/data/site";

export const alt = `${site.name}, ${site.role}`;
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#12100e",
          color: "#ece9e2",
          fontFamily: "Bricolage",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34, fontWeight: 600 }}>
          <div>{site.name}</div>
          <div style={{ color: "#e4572e" }}>{site.role}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 176, fontWeight: 700, lineHeight: 0.9, letterSpacing: -7 }}>
          <div>Curiosity,</div>
          <div>compiled.</div>
        </div>
      </div>
    ),
    await ogOptions()
  );
}

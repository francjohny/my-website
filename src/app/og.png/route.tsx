import { ImageResponse } from "next/og";
import { profile } from "@/content/site";

export const dynamic = "force-static";

// Returns null when offline so the build still succeeds with the default font.
async function loadSpaceGroteskBold(text: string): Promise<ArrayBuffer | null> {
  try {
    const cssUrl = `https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@700&text=${encodeURIComponent(text)}`;
    const css = await (await fetch(cssUrl)).text();
    const src = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!src) return null;
    const res = await fetch(src);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

export async function GET() {
  const [first, last] = profile.name.toUpperCase().split(" ");
  const roles = [...profile.roles, profile.location].join(" · ");
  const domain = "FRANCJOHNY.COM";
  const font = await loadSpaceGroteskBold(`${domain}${first}${last}${roles}`);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#fff",
          border: "24px solid #000",
          padding: "56px 72px",
          color: "#000",
          fontFamily: font ? "Space Grotesk" : undefined,
        }}
      >
        <div style={{ display: "flex", fontSize: 28, fontWeight: 700, letterSpacing: 6 }}>{domain}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 172, fontWeight: 700, lineHeight: 0.88, letterSpacing: -8 }}>{first}</div>
          <div style={{ fontSize: 172, fontWeight: 700, lineHeight: 0.88, letterSpacing: -8 }}>{last}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ width: 72, height: 18, background: "#ff0000", marginRight: 28 }} />
          <div style={{ fontSize: 38, fontWeight: 700 }}>{roles}</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: font ? [{ name: "Space Grotesk", data: font, weight: 700, style: "normal" }] : undefined,
    },
  );
}

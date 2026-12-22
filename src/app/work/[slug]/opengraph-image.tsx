import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { ogOptions, ogShot, ogSize } from "@/lib/og";
import { getProject, projects } from "@/data/projects";
import { readableOn } from "@/lib/readable";
import { site } from "@/data/site";

export const alt = "Project case study by Manas Dubey";
export const size = ogSize;
export const contentType = "image/png";
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const ink = readableOn(project.accent);
  const shot = project.slides ? await ogShot(project.slides[0]) : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: project.accent,
          color: ink,
          fontFamily: "Bricolage",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: shot ? 600 : 1200,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: shot ? "64px 40px 64px 64px" : 72,
          }}
        >
          <div style={{ display: "flex", fontSize: 30, fontWeight: 600 }}>{site.name}</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontSize: shot ? 96 : 200,
                fontWeight: 700,
                lineHeight: 0.9,
                letterSpacing: shot ? -4 : -8,
              }}
            >
              {project.name}
            </div>
            <div style={{ marginTop: 28, maxWidth: 800, fontSize: 32, fontWeight: 600, lineHeight: 1.25 }}>
              {project.tagline}
            </div>
          </div>
        </div>
        {shot && (
          <img
            src={shot}
            alt=""
            width={864}
            height={540}
            style={{ position: "absolute", left: 620, top: 45, border: `3px solid ${ink}` }}
          />
        )}
      </div>
    ),
    await ogOptions()
  );
}

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { projects, getProject } from "@/data/projects";
import { site } from "@/data/site";
import { preview } from "@/lib/preview";
import { CaseStudy } from "@/components/CaseStudy";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  const title = `${p.name}, ${site.name}`;
  const path = `/work/${p.slug}`;
  const images = [preview(p.slug, `${p.name}, a project by ${site.name}`)];
  return {
    title,
    description: p.tagline,
    alternates: { canonical: path },
    openGraph: {
      title,
      description: p.tagline,
      url: path,
      siteName: site.name,
      type: "article",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: p.tagline,
      images,
    },
  };
}

export default async function WorkPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  return <CaseStudy project={project} />;
}

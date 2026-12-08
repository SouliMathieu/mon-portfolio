import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import ProjectsGrid from "@/components/projects/ProjectsGrid";
import JsonLd from "@/components/seo/JsonLd";
import { SITE_URL, languageAlternates } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isEn = locale === "en";

  return {
    title: isEn ? "Projects" : "Projets",
    description: isEn
      ? "Selected projects in geomatics, GIS, remote sensing, spatial data, GeoAI and software development."
      : "Sélection de projets en géomatique, SIG, télédétection, données spatiales, GeoAI et développement logiciel.",
    alternates: languageAlternates(locale, "/projects"),
    openGraph: {
      title: isEn ? "Projects — Mathieu Souli" : "Projets — Mathieu Souli",
      url: SITE_URL + "/" + locale + "/projects",
      type: "website",
    },
  };
}

export const dynamic = "force-dynamic";

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("Projects");

  const projects = await prisma.project.findMany({
    orderBy: { order: "asc" },
    include: {
      images: { orderBy: { order: "asc" }, take: 1 },
      technologies: { select: { name: true } },
    },
  });

  const mapped = projects.map((p) => ({
    slug: p.slug,
    title: locale === "fr" ? p.titleFr : p.titleEn,
    category: locale === "fr" ? p.categoryFr : p.categoryEn,
    description: locale === "fr" ? p.descriptionFr : p.descriptionEn,
    coverUrl: p.images[0]?.url ?? null,
    coverAlt: (locale === "fr" ? p.images[0]?.altFr : p.images[0]?.altEn) ?? undefined,
    featured: p.featured,
    demoUrl: p.demoUrl,
    codeUrl: p.codeUrl,
    technologies: p.technologies.map((tech) => tech.name),
  }));

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": SITE_URL + "/" + locale + "/projects#collection",
    url: SITE_URL + "/" + locale + "/projects",
    name: locale === "fr" ? "Projets de Mathieu Souli" : "Projects by Mathieu Souli",
    inLanguage: locale,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: mapped.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "CreativeWork",
          name: project.title,
          description: project.description,
          url: SITE_URL + "/" + locale + "/projects/" + project.slug,
          creator: { "@id": SITE_URL + "/#person" },
          keywords: project.technologies,
        },
      })),
    },
  };

  return (
    <main className="relative mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20 md:py-28 lg:px-8">
      <JsonLd data={structuredData} />
      <header className="mb-8 max-w-2xl sm:mb-14">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#4DFFA0]">
          {t("eyebrow")}
        </p>
        <h1 className="mt-4 break-words font-[var(--font-space-grotesk)] text-3xl text-[#F4F6F8] sm:text-4xl md:text-5xl">
          {t("title")}
        </h1>
        <p className="mt-4 text-[#F4F6F8]/60 md:text-lg">{t("subtitle")}</p>
      </header>

      <ProjectsGrid projects={mapped} locale={locale} />
    </main>
  );
}

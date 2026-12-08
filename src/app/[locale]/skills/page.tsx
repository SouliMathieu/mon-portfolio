import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import SkillsGrid from "@/components/skills/SkillsGrid";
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
    title: isEn ? "Skills" : "Compétences",
    description: isEn
      ? "Technical skills across geomatics, GIS, remote sensing, data analysis and software development."
      : "Compétences techniques en géomatique, SIG, télédétection, analyse de données et développement logiciel.",
    alternates: languageAlternates(locale, "/skills"),
    openGraph: {
      title: isEn ? "Skills — Mathieu Souli" : "Compétences — Mathieu Souli",
      url: SITE_URL + "/" + locale + "/skills",
      type: "website",
    },
  };
}

export const dynamic = "force-dynamic";

export default async function SkillsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("Skills");

  const skillBlocks = await prisma.skillBlock.findMany({
    orderBy: { order: "asc" },
    include: {
      technologies: {
        orderBy: [{ level: "desc" }, { name: "asc" }],
        include: {
          projects: {
            select: { slug: true, titleFr: true, titleEn: true },
          },
        },
      },
    },
  });

  const blocks = skillBlocks.map((block) => ({
    slug: block.slug,
    title: locale === "fr" ? block.titleFr : block.titleEn,
    description: locale === "fr" ? block.descriptionFr : block.descriptionEn,
    technologies: block.technologies.map((tech) => ({
      id: tech.id,
      name: tech.name,
      level: tech.level,
      projects: tech.projects,
    })),
  }));

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": SITE_URL + "/" + locale + "/skills#collection",
    url: SITE_URL + "/" + locale + "/skills",
    name: locale === "fr" ? "Compétences de Mathieu Souli" : "Mathieu Souli's skills",
    inLanguage: locale,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: blocks.map((block, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: block.title,
        description: block.description,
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

      <SkillsGrid blocks={blocks} locale={locale} />
    </main>
  );
}

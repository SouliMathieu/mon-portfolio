import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import Hero from "@/components/sections/Hero";
import NebulaBackground from "@/components/sections/NebulaBackground";
import GlobeLoader from "@/components/sections/GlobeLoader";
import ExpertiseCards from "@/components/sections/ExpertiseCards";
import { SITE_URL, languageAlternates } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isEn = locale === "en";

  return {
    title: "Portfolio",
    description: isEn
      ? "Explore Mathieu Souli's work in geoinformation, GIS, remote sensing, GeoAI and application development."
      : "Découvrez les travaux de Mathieu Souli en géoinformation, SIG, télédétection, GeoAI et développement d’applications.",
    alternates: languageAlternates(locale),
    openGraph: {
      title: "Mathieu Souli — Portfolio",
      description: isEn
        ? "Geoinformation engineering student · GeoAI & spatial data."
        : "Élève-ingénieur en géoinformation · GeoAI & données spatiales.",
      url: SITE_URL + "/" + locale,
      type: "website",
    },
  };
}

export const dynamic = "force-dynamic";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  const [projectsCount, technologiesCount, certificationsCount] =
    await Promise.all([
      prisma.project.count(),
      prisma.technology.count(),
      prisma.certification.count(),
    ]);

  const heroContent = await prisma.heroContent.findFirst();
  const heroTextProps = heroContent
    ? {
        role: locale === "en" ? heroContent.roleEn : heroContent.roleFr,
        tagline:
          locale === "en" ? heroContent.taglineEn : heroContent.taglineFr,
        description:
          locale === "en"
            ? heroContent.descriptionEn
            : heroContent.descriptionFr,
      }
    : {};

  return (
    <main className="relative min-h-[calc(100vh-5rem)] overflow-hidden flex items-center">
      <NebulaBackground />
      <div className="w-full flex flex-col lg:flex-row items-center justify-between relative">
        <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none lg:hidden">
          <GlobeLoader />
        </div>
        <Hero
          locale={locale}
          stats={{
            projects: projectsCount,
            technologies: technologiesCount,
            certifications: certificationsCount,
          }}
          {...heroTextProps}
        />
        <div className="hidden lg:block relative flex-shrink-0 pr-12">
          <GlobeLoader />
          <ExpertiseCards />
        </div>
      </div>
    </main>
  );
}

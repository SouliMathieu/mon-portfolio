import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { absoluteUrl, localizedPath } from "@/lib/site";

export const dynamic = "force-dynamic";

const locales = ["fr", "en"] as const;

function languageLinks(path: string) {
  const fr = absoluteUrl(localizedPath("fr", path));
  const en = absoluteUrl(localizedPath("en", path));

  return {
    fr,
    en,
    "x-default": fr,
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const publicPaths = [
    { path: "", priority: 1, changeFrequency: "weekly" as const },
    { path: "/about", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/skills", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/projects", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/contact", priority: 0.7, changeFrequency: "yearly" as const },
    { path: "/legal", priority: 0.2, changeFrequency: "yearly" as const },
  ];

  const documentEntries: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/cv/fr"), changeFrequency: "yearly", priority: 0.6 },
    { url: absoluteUrl("/cv/en"), changeFrequency: "yearly", priority: 0.6 },
  ];

  const staticEntries: MetadataRoute.Sitemap = locales.flatMap((locale) =>
    publicPaths.map((page) => ({
      url: absoluteUrl(localizedPath(locale, page.path)),
      changeFrequency: page.changeFrequency,
      priority: page.priority,
      alternates: { languages: languageLinks(page.path) },
    }))
  );

  try {
    const projects = await prisma.project.findMany({
      select: { slug: true, updatedAt: true },
      orderBy: { order: "asc" },
    });

    const projectEntries: MetadataRoute.Sitemap = projects.flatMap((project) =>
      locales.map((locale) => {
        const path = "/projects/" + project.slug;
        return {
          url: absoluteUrl(localizedPath(locale, path)),
          lastModified: project.updatedAt,
          changeFrequency: "monthly" as const,
          priority: 0.7,
          alternates: { languages: languageLinks(path) },
        };
      })
    );

    return [...staticEntries, ...projectEntries, ...documentEntries];
  } catch (error) {
    // Les pages principales restent découvrables même si la base est momentanément indisponible.
    console.error("Impossible de charger les projets du sitemap :", error);
    return staticEntries;
  }
}

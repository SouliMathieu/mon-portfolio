import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const cacheHeaders = {
  "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
};

export async function GET(request: NextRequest) {
  const locale = request.nextUrl.searchParams.get("locale") === "en" ? "en" : "fr";
  const query = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);

  try {
    const where = query
      ? {
          OR: [
            { titleFr: { contains: query } },
            { titleEn: { contains: query } },
            { descriptionFr: { contains: query } },
            { descriptionEn: { contains: query } },
            { categoryFr: { contains: query } },
            { categoryEn: { contains: query } },
          ],
        }
      : undefined;

    const projects = await prisma.project.findMany({
      where,
      orderBy: { order: "asc" },
      take: 50,
      select: {
        slug: true,
        titleFr: true,
        titleEn: true,
        categoryFr: true,
        categoryEn: true,
        descriptionFr: true,
        descriptionEn: true,
        demoUrl: true,
        codeUrl: true,
        featured: true,
        images: {
          orderBy: { order: "asc" },
          take: 1,
          select: { url: true, altFr: true, altEn: true },
        },
        technologies: { select: { name: true } },
      },
    });

    return NextResponse.json(
      {
        locale,
        count: projects.length,
        projects: projects.map((project) => ({
          slug: project.slug,
          title: locale === "en" ? project.titleEn : project.titleFr,
          category: locale === "en" ? project.categoryEn : project.categoryFr,
          description: locale === "en" ? project.descriptionEn : project.descriptionFr,
          url: "/" + locale + "/projects/" + project.slug,
          demoUrl: project.demoUrl,
          codeUrl: project.codeUrl,
          featured: project.featured,
          image: project.images[0]?.url ?? null,
          imageAlt:
            (locale === "en" ? project.images[0]?.altEn : project.images[0]?.altFr) ?? null,
          technologies: project.technologies.map((technology) => technology.name),
        })),
      },
      { headers: cacheHeaders }
    );
  } catch (error) {
    console.error("Erreur API agent — liste des projets :", error);
    return NextResponse.json(
      { error: "Catalogue de projets temporairement indisponible." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}

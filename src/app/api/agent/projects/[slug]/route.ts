import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const locale = request.nextUrl.searchParams.get("locale") === "en" ? "en" : "fr";

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100) {
    return NextResponse.json({ error: "Slug invalide." }, { status: 400 });
  }

  try {
    const project = await prisma.project.findUnique({
      where: { slug },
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
        updatedAt: true,
        images: {
          orderBy: { order: "asc" },
          select: { url: true, altFr: true, altEn: true },
        },
        technologies: { select: { name: true } },
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Projet introuvable." }, { status: 404 });
    }

    return NextResponse.json(
      {
        locale,
        project: {
          slug: project.slug,
          title: locale === "en" ? project.titleEn : project.titleFr,
          category: locale === "en" ? project.categoryEn : project.categoryFr,
          description: locale === "en" ? project.descriptionEn : project.descriptionFr,
          url: "/" + locale + "/projects/" + project.slug,
          demoUrl: project.demoUrl,
          codeUrl: project.codeUrl,
          featured: project.featured,
          updatedAt: project.updatedAt.toISOString(),
          images: project.images.map((image) => ({
            url: image.url,
            alt: (locale === "en" ? image.altEn : image.altFr) ?? null,
          })),
          technologies: project.technologies.map((technology) => technology.name),
        },
      },
      { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
    );
  } catch (error) {
    console.error("Erreur API agent — détail du projet :", error);
    return NextResponse.json(
      { error: "Projet temporairement indisponible." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}

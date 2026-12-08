import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { absoluteUrl, localizedPath } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const locale = request.nextUrl.searchParams.get("locale") === "en" ? "en" : "fr";

  try {
    const about = await prisma.aboutContent.findFirst({
      select: { email: true, phone: true, linkedin: true, github: true, location: true },
    });

    return NextResponse.json(
      {
        name: "Mathieu Souli",
        email: about?.email || null,
        telephone: about?.phone || null,
        location: about?.location || null,
        linkedin: about?.linkedin || "https://www.linkedin.com/in/mathieu-souli/",
        github: about?.github || "https://github.com/SouliMathieu",
        contactPage: absoluteUrl(localizedPath(locale, "/contact")),
      },
      { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
    );
  } catch (error) {
    console.error("Erreur API agent — coordonnées publiques :", error);
    return NextResponse.json(
      { error: "Coordonnées temporairement indisponibles." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}

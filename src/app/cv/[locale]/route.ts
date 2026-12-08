import { NextResponse } from "next/server";
import { getCvUrls } from "@/lib/cloudinary";

type Locale = "fr" | "en";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string }> }
) {
  const { locale } = await params;
  if (locale !== "fr" && locale !== "en") {
    return new NextResponse("Document introuvable.", { status: 404 });
  }

  const urls = getCvUrls();
  return NextResponse.redirect(urls[locale as Locale], 302);
}

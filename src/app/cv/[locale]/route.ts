import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";
import {
  cloudinary,
  CV_EN_PUBLIC_ID,
  CV_FR_PUBLIC_ID,
} from "@/lib/cloudinary";

type Locale = "fr" | "en";

const CV_ASSETS: Record<Locale, { publicId: string; filename: string }> = {
  fr: { publicId: CV_FR_PUBLIC_ID, filename: "cv-fr.pdf" },
  en: { publicId: CV_EN_PUBLIC_ID, filename: "cv-en.pdf" },
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isPdf(bytes: Uint8Array) {
  return (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

async function loadCv(locale: Locale): Promise<Uint8Array> {
  const asset = CV_ASSETS[locale];

  // L'API Cloudinary fournit l'URL versionnée réelle de l'asset. Cela évite
  // les URL stables sans version qui peuvent répondre 404 après un overwrite.
  try {
    const resource = await cloudinary.api.resource(asset.publicId, {
      resource_type: "image",
      type: "upload",
    });

    if (!resource.secure_url) {
      throw new Error("URL Cloudinary absente.");
    }

    const response = await fetch(resource.secure_url, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Cloudinary a répondu ${response.status}.`);
    }

    const bytes = new Uint8Array(await response.arrayBuffer());
    if (!isPdf(bytes)) {
      throw new Error("Le fichier Cloudinary n'est pas un PDF valide.");
    }

    return bytes;
  } catch {
    // Repli sur les PDF livrés avec le site si Cloudinary est indisponible
    // ou si le CV n'a pas encore été chargé dans le back-office.
    const localPath = join(process.cwd(), "public", "documents", asset.filename);
    const localFile = await readFile(localPath);
    const bytes = new Uint8Array(localFile);

    if (!isPdf(bytes)) {
      throw new Error("Le fichier CV local n'est pas un PDF valide.");
    }

    return bytes;
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ locale: string }> }
) {
  const { locale: requestedLocale } = await params;

  if (requestedLocale !== "fr" && requestedLocale !== "en") {
    return new NextResponse("Document introuvable.", { status: 404 });
  }

  const locale: Locale = requestedLocale;
  const { filename } = CV_ASSETS[locale];
  const shouldDownload = new URL(request.url).searchParams.get("download") === "1";

  try {
    const pdf = await loadCv(locale);
    const body = new ArrayBuffer(pdf.byteLength);
    new Uint8Array(body).set(pdf);

    return new NextResponse(body, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${shouldDownload ? "attachment" : "inline"}; filename="${filename}"`,
        "Content-Length": String(pdf.byteLength),
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "SAMEORIGIN",
        "Content-Security-Policy": "frame-ancestors 'self'",
      },
    });
  } catch {
    return new NextResponse("CV indisponible pour le moment.", { status: 404 });
  }
}

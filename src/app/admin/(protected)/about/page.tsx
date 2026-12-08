import { prisma } from "@/lib/prisma";
import AboutForm from "@/components/admin/about/AboutForm";
import { cvExists, CV_FR_PUBLIC_ID, CV_EN_PUBLIC_ID } from "@/lib/cloudinary";

type HighlightItem = { title: string; period: string; description: string };

export default async function AdminAboutPage() {
  const about = await prisma.aboutContent.findFirst();

  const [hasCvFr, hasCvEn] = await Promise.all([
    cvExists(CV_FR_PUBLIC_ID),
    cvExists(CV_EN_PUBLIC_ID),
  ]);

  const initialData = {
    titleFr: about?.titleFr ?? "",
    titleEn: about?.titleEn ?? "",
    bioFr: about?.bioFr ?? "",
    bioEn: about?.bioEn ?? "",
    highlightsFr: (about?.highlightsFr as HighlightItem[]) ?? [],
    highlightsEn: (about?.highlightsEn as HighlightItem[]) ?? [],
    email: about?.email ?? "",
    phone: about?.phone ?? "",
    linkedin: about?.linkedin ?? "",
    github: about?.github ?? "",
    location: about?.location ?? "",
    photoUrl: about?.photoUrl ?? null,
    hasCvFr,
    hasCvEn,
  };

  return (
    <div>
      <h1 className="font-[var(--font-space-grotesk)] text-2xl text-[#F4F6F8] mb-1">
        À propos
      </h1>
      <p className="font-[var(--font-ibm-plex-mono)] text-xs text-[#4DFFA0] mb-8">
        Titre, bio, temps forts, coordonnées et CV
      </p>

      <AboutForm initialData={initialData} />
    </div>
  );
}
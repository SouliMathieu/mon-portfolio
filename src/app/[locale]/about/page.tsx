import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import AboutBio from "@/components/sections/AboutBio";
import HighlightsCarousel from "@/components/sections/HighlightsCarousel";
import Certifications from "@/components/sections/Certifications";
import Services from "@/components/sections/Services";
import ContactInfo from "@/components/sections/ContactInfo";
import ContactForm from "@/components/sections/ContactForm";
import JsonLd from "@/components/seo/JsonLd";
import { SITE_SOCIALS, SITE_URL, languageAlternates } from "@/lib/site";

type Highlight = { title: string; period: string; description: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isEn = locale === "en";

  return {
    title: isEn ? "About Mathieu Souli" : "À propos de Mathieu Souli",
    description: isEn
      ? "Education, experience and professional interests of Mathieu Souli, geoinformation engineering student at FST Tangier."
      : "Parcours académique, expériences et domaines d’intérêt de Mathieu Souli, élève-ingénieur en géoinformation à la FST de Tanger.",
    alternates: languageAlternates(locale, "/about"),
    openGraph: {
      title: isEn ? "About Mathieu Souli" : "À propos de Mathieu Souli",
      url: SITE_URL + "/" + locale + "/about",
      type: "profile",
    },
  };
}

export const dynamic = "force-dynamic";

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isEn = locale === "en";

  const [about, certifications, services] = await Promise.all([
    prisma.aboutContent.findFirst(),
    prisma.certification.findMany({ orderBy: { date: "desc" } }),
    prisma.service.findMany({ orderBy: { order: "asc" } }),
  ]);

  const title = about ? (isEn ? about.titleEn : about.titleFr) : "";
  const bio = about ? (isEn ? about.bioEn : about.bioFr) : "";
  const highlights = about
    ? ((isEn ? about.highlightsEn : about.highlightsFr) as Highlight[])
    : [];

  const certificationItems = certifications.map((cert) => ({
    title: isEn ? cert.titleEn : cert.titleFr,
    issuer: cert.issuer,
    date: cert.date.toLocaleDateString(isEn ? "en-US" : "fr-FR", {
      month: "long",
      year: "numeric",
    }),
    url: cert.url,
    fileUrl: cert.fileUrl,
  }));

  const serviceItems = services.map((service) => ({
    title: isEn ? service.titleEn : service.titleFr,
    description: isEn ? service.descriptionEn : service.descriptionFr,
  }));

  const sameAs = [about?.linkedin, about?.github].filter(
    (value): value is string => !!value && /^https:\/\//i.test(value)
  );

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": SITE_URL + "/#person",
    name: "Mathieu Souli",
    url: SITE_URL,
    description: bio,
    jobTitle: isEn
      ? "Geoinformation engineering student"
      : "Élève-ingénieur en géoinformation",
    ...(about?.email ? { email: about.email } : {}),
    ...(about?.phone ? { telephone: about.phone } : {}),
    ...(about?.location
      ? { homeLocation: { "@type": "Place", name: about.location } }
      : {}),
    sameAs: sameAs.length ? sameAs : SITE_SOCIALS,
    affiliation: {
      "@type": "EducationalOrganization",
      "@id": "https://fstt.ac.ma/#organization",
      name: "Faculté des Sciences et Techniques de Tanger",
      url: "https://fstt.ac.ma/",
      telephone: "05 39 39 39 54/55",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Ancienne route de l'aéroport, km 10, Ziaten, BP 416",
        addressLocality: "Tanger",
        addressCountry: "MA",
      },
    },
    knowsAbout: [
      "Geographic information systems",
      "Remote sensing",
      "GeoAI",
      "Spatial data analysis",
      "Application development",
    ],
  };

  const profilePageSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": SITE_URL + "/" + locale + "/about#profile",
    url: SITE_URL + "/" + locale + "/about",
    name: isEn ? "About Mathieu Souli" : "À propos de Mathieu Souli",
    inLanguage: locale,
    mainEntity: { "@id": SITE_URL + "/#person" },
  };

  return (
    <main className="relative min-h-screen px-4 py-12 sm:px-6 sm:py-16 lg:px-8 xl:px-12">
      <JsonLd data={[personSchema, profilePageSchema]} />
      <AboutBio title={title} bio={bio} photoUrl={about?.photoUrl ?? null} />
      <HighlightsCarousel highlights={highlights} locale={locale} />
      <Certifications
        certifications={certificationItems}
        heading="Certifications"
        locale={locale}
      />
      <Services
        services={serviceItems}
        heading="Services"
        subheading={
          isEn ? "Let's talk about your project" : "Discutons de votre projet"
        }
        ctaLabel={isEn ? "Get in touch" : "Me contacter"}
      />
      <div
        id="contact"
        className="mx-auto mt-12 flex w-full max-w-5xl min-w-0 flex-col gap-6 scroll-mt-24 sm:mt-16 sm:gap-8 lg:flex-row"
      >
        <ContactInfo
          email={about?.email ?? ""}
          phone={about?.phone ?? ""}
          linkedin={about?.linkedin ?? ""}
          github={about?.github ?? ""}
          location={about?.location ?? ""}
        />
        <ContactForm />
      </div>
    </main>
  );
}

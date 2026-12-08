import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import Header from "@/components/nav/Header";
import Footer from "@/components/nav/Footer";
import JsonLd from "@/components/seo/JsonLd";
import WebMcpTools from "@/components/seo/WebMcpTools";
import {
  PROFILE_DESCRIPTION,
  SITE_NAME,
  SITE_SOCIALS,
  SITE_URL,
} from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isEn = locale === "en";
  const title = isEn
    ? "Mathieu Souli — Geoinformation Engineering Student | GeoAI & Spatial Data"
    : "Mathieu Souli — Élève-ingénieur en Géoinformation | GeoAI & Data Spatiale";

  return {
    title: {
      default: title,
      template: "%s | Mathieu Souli",
    },
    description: isEn ? PROFILE_DESCRIPTION.en : PROFILE_DESCRIPTION.fr,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url: SITE_URL + "/" + locale,
      locale: isEn ? "en_US" : "fr_FR",
      title,
      description: isEn ? PROFILE_DESCRIPTION.en : PROFILE_DESCRIPTION.fr,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = await getMessages();
  const isEn = locale === "en";

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": SITE_URL + "/#website",
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: ["fr", "en"],
      publisher: { "@id": SITE_URL + "/#person" },
    },
    {
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": SITE_URL + "/#person",
      name: "Mathieu Souli",
      url: SITE_URL,
      image: SITE_URL + "/images/profile.jpg",
      description: isEn ? PROFILE_DESCRIPTION.en : PROFILE_DESCRIPTION.fr,
      jobTitle: isEn
        ? "Geoinformation engineering student"
        : "Élève-ingénieur en géoinformation",
      sameAs: SITE_SOCIALS,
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
    },
  ];

  return (
    <NextIntlClientProvider messages={messages}>
      <JsonLd data={structuredData} />
      <WebMcpTools locale={locale} />
      <Header locale={locale} />
      <div className="pt-20">{children}</div>
      <Footer locale={locale} />
    </NextIntlClientProvider>
  );
}

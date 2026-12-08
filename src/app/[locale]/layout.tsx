import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import Header from "@/components/nav/Header";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const isEn = locale === "en";
  return {
    title: isEn
      ? "Mathieu Souli — Geoinformation Engineering Student | GeoAI & Spatial Data"
      : "Mathieu Souli — Élève-ingénieur en Géoinformation | GeoAI & Data Spatiale",
    description: isEn
      ? "Portfolio of Mathieu Souli, geoinformation engineering student at FST Tangier, graduating in 2027. GIS, remote sensing, GeoAI and software development."
      : "Portfolio de Mathieu Souli, élève-ingénieur en géoinformation à la FST de Tanger, diplôme prévu en 2027. SIG, télédétection, GeoAI et développement.",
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

  return (
    <NextIntlClientProvider messages={messages}>
      <Header locale={locale} />
      {/* pt-20 compense la hauteur fixe du header (h-20) pour éviter que le
          contenu ne passe dessous */}
      <div className="pt-20">{children}</div>
    </NextIntlClientProvider>
  );
}
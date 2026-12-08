import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import ContactInfo from "@/components/sections/ContactInfo";
import ContactForm from "@/components/sections/ContactForm";
import JsonLd from "@/components/seo/JsonLd";
import { SITE_NAME, SITE_URL, languageAlternates } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isEn = locale === "en";

  return {
    title: "Contact",
    description: isEn
      ? "Contact Mathieu Souli about a final-year internship, freelance work or a geoinformation project."
      : "Contacter Mathieu Souli pour un stage de fin d’études, une mission freelance ou un projet en géoinformation.",
    alternates: languageAlternates(locale, "/contact"),
    openGraph: {
      title: "Contact | " + SITE_NAME,
      description: isEn
        ? "Professional contact details for Mathieu Souli."
        : "Coordonnées professionnelles de Mathieu Souli.",
      url: SITE_URL + "/" + locale + "/contact",
      type: "website",
    },
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isEn = locale === "en";
  const about = await prisma.aboutContent.findFirst({
    select: { email: true, phone: true, linkedin: true, github: true, location: true },
  });

  const email = about?.email ?? "soulimathieu65@gmail.com";
  const phone = about?.phone ?? "";
  const sameAs = [about?.linkedin, about?.github].filter(
    (value): value is string => !!value && /^https:\/\//i.test(value)
  );

  const contactPageSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": SITE_URL + "/" + locale + "/contact#webpage",
    url: SITE_URL + "/" + locale + "/contact",
    name: isEn ? "Contact Mathieu Souli" : "Contacter Mathieu Souli",
    inLanguage: locale,
    mainEntity: {
      "@type": "Person",
      name: "Mathieu Souli",
      url: SITE_URL,
      email,
      ...(phone ? { telephone: phone } : {}),
      sameAs,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "professional enquiries",
        email,
        ...(phone ? { telephone: phone } : {}),
        availableLanguage: ["French", "English"],
      },
    },
  };

  return (
    <main className="relative mx-auto min-h-screen w-full max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <JsonLd data={contactPageSchema} />
      <header className="mb-8 max-w-2xl sm:mb-12">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#4DFFA0]">
          {isEn ? "Get in touch" : "Prendre contact"}
        </p>
        <h1 className="mt-4 font-[var(--font-space-grotesk)] text-3xl text-[#F4F6F8] sm:text-4xl">
          Contact
        </h1>
        <p className="mt-4 text-[#F4F6F8]/65">
          {isEn
            ? "For a final-year internship, freelance assignment or geoinformation project, use the details below or send a message."
            : "Pour un stage de fin d’études, une mission freelance ou un projet en géoinformation, utilise les coordonnées ci-dessous ou envoie un message."}
        </p>
      </header>

      <div className="flex min-w-0 flex-col gap-6 sm:gap-8 lg:flex-row">
        <ContactInfo
          email={email}
          phone={phone}
          linkedin={about?.linkedin ?? ""}
          github={about?.github ?? ""}
          location={about?.location ?? ""}
        />
        <div className="w-full min-w-0">
          <ContactForm />
        </div>
      </div>
    </main>
  );
}

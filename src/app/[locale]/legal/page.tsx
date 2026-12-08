import type { Metadata } from "next";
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
    title: isEn ? "Legal notice and privacy" : "Mentions légales et confidentialité",
    description: isEn
      ? "Website publisher, hosting and information about personal data submitted through the contact form."
      : "Éditeur du site, hébergement et informations sur les données personnelles transmises par le formulaire de contact.",
    alternates: languageAlternates(locale, "/legal"),
    openGraph: {
      title: (isEn ? "Legal notice and privacy" : "Mentions légales et confidentialité") + " | " + SITE_NAME,
      url: SITE_URL + "/" + locale + "/legal",
      type: "website",
    },
  };
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isEn = locale === "en";

  return (
    <main className="relative mx-auto min-h-screen w-full max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": SITE_URL + "/" + locale + "/legal#webpage",
          url: SITE_URL + "/" + locale + "/legal",
          name: isEn ? "Legal notice and privacy" : "Mentions légales et confidentialité",
          inLanguage: locale,
          isPartOf: { "@id": SITE_URL + "/#website" },
        }}
      />
      <header className="mb-10">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#4DFFA0]">
          {isEn ? "Website information" : "Informations sur le site"}
        </p>
        <h1 className="mt-4 font-[var(--font-space-grotesk)] text-3xl text-[#F4F6F8] sm:text-4xl">
          {isEn ? "Legal notice and privacy" : "Mentions légales et confidentialité"}
        </h1>
        <p className="mt-4 text-sm text-[#F4F6F8]/55">
          {isEn ? "Last updated: 8 December 2026." : "Dernière mise à jour : 8 décembre 2026."}
        </p>
      </header>

      {isEn ? (
        <div className="space-y-8 text-sm leading-7 text-[#F4F6F8]/75">
          <section>
            <h2 className="mb-2 text-xl font-semibold text-[#F4F6F8]">Website publisher</h2>
            <p>This personal portfolio is published by Mathieu Souli. For any question about the website or personal data, contact <a className="text-[#4DFFA0] underline" href="mailto:soulimathieu65@gmail.com">soulimathieu65@gmail.com</a>.</p>
            <p className="mt-2">Website: <a className="text-[#4DFFA0] underline" href="https://mathieusouli.com">mathieusouli.com</a>.</p>
          </section>
          <section>
            <h2 className="mb-2 text-xl font-semibold text-[#F4F6F8]">Hosting</h2>
            <p>The website is deployed and hosted using Hostinger infrastructure.</p>
          </section>
          <section>
            <h2 className="mb-2 text-xl font-semibold text-[#F4F6F8]">Information submitted through the contact form</h2>
            <p>The contact form requests a name, an email address and a message. These details are used to respond to the enquiry and any related follow-up. The message is stored in the website database and an email notification is sent to the publisher through Resend.</p>
            <p className="mt-2">The information is retained for the time needed to handle and follow up on the enquiry, then deleted. Do not submit sensitive personal or confidential information through this form.</p>
          </section>
          <section>
            <h2 className="mb-2 text-xl font-semibold text-[#F4F6F8]">Your requests</h2>
            <p>You may request access to, correction of or deletion of information submitted through the contact form by emailing <a className="text-[#4DFFA0] underline" href="mailto:soulimathieu65@gmail.com">soulimathieu65@gmail.com</a>.</p>
          </section>
          <section>
            <h2 className="mb-2 text-xl font-semibold text-[#F4F6F8]">External links and portfolio content</h2>
            <p>Links to external websites are provided for information. Their own privacy and usage policies apply when you visit them. Project descriptions distinguish implemented features from prototypes and ideas that were not implemented.</p>
          </section>
        </div>
      ) : (
        <div className="space-y-8 text-sm leading-7 text-[#F4F6F8]/75">
          <section>
            <h2 className="mb-2 text-xl font-semibold text-[#F4F6F8]">Éditeur du site</h2>
            <p>Ce portfolio personnel est édité par Mathieu Souli. Pour toute question concernant le site ou les données personnelles, contacte <a className="text-[#4DFFA0] underline" href="mailto:soulimathieu65@gmail.com">soulimathieu65@gmail.com</a>.</p>
            <p className="mt-2">Site : <a className="text-[#4DFFA0] underline" href="https://mathieusouli.com">mathieusouli.com</a>.</p>
          </section>
          <section>
            <h2 className="mb-2 text-xl font-semibold text-[#F4F6F8]">Hébergement</h2>
            <p>Le site est déployé et hébergé sur l’infrastructure Hostinger.</p>
          </section>
          <section>
            <h2 className="mb-2 text-xl font-semibold text-[#F4F6F8]">Informations transmises par le formulaire de contact</h2>
            <p>Le formulaire demande un nom, une adresse e-mail et un message. Ces informations servent à répondre à la demande et à assurer son suivi. Le message est enregistré dans la base de données du site et une notification est envoyée à l’éditeur par e-mail via Resend.</p>
            <p className="mt-2">Les informations sont conservées pendant le temps nécessaire au traitement et au suivi de la demande, puis supprimées. N’envoie pas d’informations personnelles sensibles ou confidentielles via ce formulaire.</p>
          </section>
          <section>
            <h2 className="mb-2 text-xl font-semibold text-[#F4F6F8]">Tes demandes</h2>
            <p>Tu peux demander l’accès aux informations transmises, leur rectification ou leur suppression en écrivant à <a className="text-[#4DFFA0] underline" href="mailto:soulimathieu65@gmail.com">soulimathieu65@gmail.com</a>.</p>
          </section>
          <section>
            <h2 className="mb-2 text-xl font-semibold text-[#F4F6F8]">Liens externes et contenu du portfolio</h2>
            <p>Les liens vers des sites externes sont fournis à titre informatif. Leurs propres politiques de confidentialité et conditions s’appliquent lorsque tu les consultes. Les descriptions de projets distinguent les fonctionnalités réellement implémentées des prototypes et pistes qui ne l’ont pas été.</p>
          </section>
        </div>
      )}
    </main>
  );
}

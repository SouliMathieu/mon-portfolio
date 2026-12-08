export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://mathieusouli.com"
).replace(/\/+$/, "");

export const SITE_NAME = "Mathieu Souli";

export const SITE_SOCIALS = [
  "https://www.linkedin.com/in/mathieu-souli/",
  "https://github.com/SouliMathieu",
];

export const PROFILE_DESCRIPTION = {
  fr: "Portfolio de Mathieu Souli, élève-ingénieur en géoinformation à la FST de Tanger. Domaines d’intérêt : SIG, télédétection, GeoAI, analyse de données spatiales et développement d’applications. Diplôme d’ingénieur prévu en 2027.",
  en: "Portfolio of Mathieu Souli, geoinformation engineering student at FST Tangier. Areas of interest include GIS, remote sensing, GeoAI, spatial data analysis and application development. Engineering graduation expected in 2027.",
};

export function localizedPath(locale: string, path = "") {
  const safeLocale = locale === "en" ? "en" : "fr";
  const suffix = path ? "/" + path.replace(/^\/+/, "") : "";
  return "/" + safeLocale + suffix;
}

export function absoluteUrl(path: string) {
  return new URL(path.startsWith("/") ? path : "/" + path, SITE_URL).toString();
}

export function languageAlternates(locale: string, path = "") {
  const fr = absoluteUrl(localizedPath("fr", path));
  const en = absoluteUrl(localizedPath("en", path));

  return {
    canonical: absoluteUrl(localizedPath(locale, path)),
    languages: {
      fr,
      en,
      "x-default": fr,
    },
  };
}

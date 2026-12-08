"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Award, ChevronDown, ExternalLink, FileText } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Card from "@/components/ui/Card";

type CertificationItem = {
  title: string;
  issuer: string;
  date: string;
  url: string | null;
  fileUrl: string | null;
};

type CertificationsProps = {
  certifications: CertificationItem[];
  heading: string;
  locale: string;
};

function isPdf(url: string | null) {
  return !!url && url.toLowerCase().endsWith(".pdf");
}

function isShortCourse(certification: CertificationItem) {
  const title = certification.title.toLowerCase();
  return (
    title.includes("geospatial intelligence and geoai") ||
    title.includes("explore lidar in 3d") ||
    title.includes("hadoop 101")
  );
}

function getProgram(certification: CertificationItem, locale: string) {
  const source = `${certification.title} ${certification.issuer}`.toLowerCase();
  if (source.includes("hadoop 101")) {
    return {
      key: "ibm-hadoop101",
      label: "IBM — Hadoop 101",
      note: locale === "fr" ? "Cours court" : "Short course",
    };
  }
  if (
    source.includes("gis, mapping, and spatial analysis") ||
    source.includes("university of toronto") ||
    source.includes("esri")
  ) {
    return {
      key: "toronto-gis",
      label: "GIS, Mapping, and Spatial Analysis",
      note: locale === "fr"
        ? "Spécialisation Coursera · University of Toronto / Esri"
        : "Coursera specialization · University of Toronto / Esri",
    };
  }
  if (
    source.includes("preparing for google cloud certification") ||
    source.includes("cloud data engineer") ||
    source.includes("google cloud")
  ) {
    return {
      key: "google-cloud-data-engineer",
      label: "Preparing for Google Cloud Certification: Cloud Data Engineer",
      note: locale === "fr"
        ? "Parcours de préparation · examen officiel non passé"
        : "Preparation pathway · official certification exam not taken",
    };
  }
  if (
    source.includes("machine learning with python") ||
    source.includes("data analysis with python") ||
    source.includes("ibm")
  ) {
    return {
      key: "ibm-data",
      label: locale === "fr" ? "Cours IBM — Data & IA" : "IBM — Data & AI courses",
      note: "Machine Learning with Python · Data Analysis with Python",
    };
  }
  const issuer = certification.issuer.trim();
  return {
    key: issuer.toLocaleLowerCase() || "programme-a-confirmer",
    label: issuer || (locale === "fr" ? "Programme à confirmer" : "Program to confirm"),
    note: "",
  };
}

export default function Certifications({
  certifications,
  heading,
  locale,
}: CertificationsProps) {
  const [expanded, setExpanded] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const t = useTranslations("about.certifications");

  const regular = useMemo(
    () => certifications.filter((cert) => !isShortCourse(cert)),
    [certifications]
  );
  const shortCourses = useMemo(
    () => certifications.filter(isShortCourse),
    [certifications]
  );
  const visible = expanded ? certifications : regular;

  const groups = useMemo(() => {
    const result = new Map<string, { label: string; note: string; items: CertificationItem[] }>();
    for (const cert of visible) {
      const program = getProgram(cert, locale);
      const group = result.get(program.key) ?? {
        label: program.label,
        note: program.note,
        items: [],
      };
      group.items.push({ ...cert, issuer: program.label });
      result.set(program.key, group);
    }
    return Array.from(result.values());
  }, [visible, locale]);

  if (!certifications || certifications.length === 0) return null;

  return (
    <section className="mx-auto mt-12 w-full max-w-5xl min-w-0 sm:mt-16" aria-labelledby="certifications-heading">
      <h2 id="certifications-heading" className="font-display text-2xl font-semibold text-offwhite mb-6">
        {heading}
      </h2>

      <div id="certifications-list" className="space-y-7">
        {groups.map((group) => (
          <div key={group.label}>
            <div className="mb-3">
              <h3 className="text-sm font-semibold text-[#F4F6F8]">{group.label}</h3>
              <p className="mt-1 text-xs text-[#F4F6F8]/50">
                {group.note ? `${group.note} · ` : ""}
                {group.items.length} {locale === "fr" ? "cours" : "courses"}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AnimatePresence initial={false}>
                {group.items.map((cert) => (
                  <motion.div
                    key={cert.title + cert.date}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: 8 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
                  >
                    <Card className="flex h-full min-w-0 items-start gap-3 !p-4 sm:!p-6">
                      {cert.fileUrl ? (
                        <a
                          href={cert.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-navy-light"
                          aria-label={locale === "fr" ? "Voir le fichier du certificat" : "View certificate file"}
                        >
                          {isPdf(cert.fileUrl) ? (
                            <FileText className="h-5 w-5 text-ndvi" />
                          ) : (
                            <Image src={cert.fileUrl} alt="" fill className="object-cover" />
                          )}
                        </a>
                      ) : (
                        <Award className="mt-0.5 h-5 w-5 shrink-0 text-ndvi" />
                      )}

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-offwhite">{cert.title}</p>
                        <p className="mt-0.5 font-mono text-xs text-offwhite/60">
                          {cert.issuer} · {cert.date}
                        </p>
                        {cert.url && (
                          <a
                            href={cert.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-xs text-ndvi transition-opacity hover:opacity-80"
                          >
                            {t("verify")} <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        ))}
      </div>

      {shortCourses.length > 0 && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls="certifications-list"
            onClick={() => setExpanded((value) => !value)}
            className="flex items-center gap-1.5 font-mono text-sm text-ndvi transition-opacity hover:opacity-80"
          >
            {expanded ? t("showLess") : t("showMore", { count: shortCourses.length })}
            <motion.span animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}>
              <ChevronDown className="h-4 w-4" />
            </motion.span>
          </button>
        </div>
      )}
    </section>
  );
}

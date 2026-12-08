"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/Button";
import Link from "next/link";
import CvPreviewButton from "@/components/sections/CvPreviewButton";
import AnimatedCounter from "@/components/ui/AnimatedCounter";
import AvailabilityBanner from "@/components/sections/AvailabilityBanner";

// Pas de modèle dédié en base pour les hackathons (un seul évènement à ce
// jour) — à incrémenter manuellement si tu en fais un autre.
const HACKATHONS_COUNT = 1;

type HeroStats = {
  projects: number;
  technologies: number;
  certifications: number;
};

type HeroProps = {
  locale: string;
  stats: HeroStats;
  role?: string;
  tagline?: string;
  description?: string;
};

export default function Hero({
  locale,
  stats,
  role,
  tagline,
  description,
}: HeroProps) {
  const t = useTranslations("hero");
  const shouldReduceMotion = useReducedMotion();

  const resolvedTagline = tagline || t("tagline");
  const resolvedRole = role || t("role");
  const resolvedDescription = description || t("description");

  const statsDisplay = [
    { value: stats.projects, suffix: "+", label: t("stats.projects") },
    { value: HACKATHONS_COUNT, suffix: "", label: t("stats.hackathons") },
    {
      value: stats.technologies,
      suffix: "+",
      label: t("stats.technologies"),
    },
    {
      value: stats.certifications,
      suffix: "",
      label: t("stats.certifications"),
    },
  ];


  const container: Variants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.12,
      },
    },
  };

  const item: Variants = {
    hidden: shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.6,
        ease: "easeOut",
      },
    },
  };

  return (
    <section className="min-h-screen flex items-center px-8 md:px-16 lg:px-24">
      <motion.div
        className="max-w-xl"
        variants={container}
        initial="hidden"
        animate="show"
      >
        <motion.p variants={item} className="font-mono text-sm text-ndvi mb-4">
          {resolvedTagline}
        </motion.p>

        <motion.h1
          variants={item}
          className="font-display text-5xl md:text-6xl font-bold text-offwhite leading-tight mb-4"
        >
          {t("name")}
        </motion.h1>

        <motion.p variants={item} className="text-lg text-offwhite/70 mb-6">
          {resolvedRole}
        </motion.p>

        <motion.p
          variants={item}
          className="text-offwhite/80 mb-10 leading-relaxed"
        >
          {resolvedDescription}
        </motion.p>

        <motion.div variants={item} className="mb-8">
          <AvailabilityBanner />
        </motion.div>

        <motion.div variants={item} className="mb-6 flex flex-wrap items-center gap-3">
          <CvPreviewButton locale={locale} />
          <Button variant="secondary" href={`/${locale}/about#contact`}>
            {t("cta_contact")}
          </Button>
          <Link
            href={`/${locale}/projects`}
            className="px-2 py-2 text-sm font-medium text-[#F4F6F8]/65 transition-colors hover:text-[#4DFFA0]"
          >
            {t("cta_projects")} <span aria-hidden="true">→</span>
          </Link>
        </motion.div>
        <motion.div variants={item} className="mb-14" />

        <motion.div
          variants={item}
          className="grid grid-cols-2 sm:grid-cols-4 gap-6"
        >
          {statsDisplay.map((stat) => (
            <div key={stat.label}>
              <p className="font-mono text-2xl font-semibold text-ndvi">
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </p>
              <p className="text-sm text-offwhite/60">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
}
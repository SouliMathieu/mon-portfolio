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
    <section className="flex min-h-[calc(100vh-5rem)] w-full min-w-0 flex-1 items-center px-4 py-10 sm:px-6 sm:py-12 md:px-10 lg:w-auto lg:px-12 xl:px-20 2xl:px-24">
      <motion.div
        className="w-full max-w-xl min-w-0"
        variants={container}
        initial="hidden"
        animate="show"
      >
        <motion.p variants={item} className="mb-4 break-words font-mono text-xs text-ndvi sm:text-sm">
          {resolvedTagline}
        </motion.p>

        <motion.h1
          variants={item}
          className="mb-4 break-words font-display text-4xl font-bold leading-tight text-offwhite sm:text-5xl md:text-6xl"
        >
          {t("name")}
        </motion.h1>

        <motion.p variants={item} className="mb-6 text-base text-offwhite/70 sm:text-lg">
          {resolvedRole}
        </motion.p>

        <motion.p
          variants={item}
          className="mb-8 text-sm leading-relaxed text-offwhite/80 sm:mb-10 sm:text-base"
        >
          {resolvedDescription}
        </motion.p>

        <motion.div variants={item} className="mb-8">
          <AvailabilityBanner />
        </motion.div>

        <motion.div variants={item} className="mb-10 flex flex-wrap items-center gap-2 sm:mb-14 sm:gap-3">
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

        <motion.div
          variants={item}
          className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4 sm:gap-6"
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
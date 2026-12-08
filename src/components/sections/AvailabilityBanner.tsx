"use client";

import Button from "@/components/ui/Button";
import { useTranslations } from "next-intl";

type AvailabilityBannerProps = {
  locale: string;
  className?: string;
};

export default function AvailabilityBanner({ locale, className = "" }: AvailabilityBannerProps) {
  const t = useTranslations("hero");
  return (
    <section
      aria-label={isEn ? "Internship availability" : "Disponibilité pour un stage"}
      className={`rounded-2xl border border-[#4DFFA0]/25 bg-[#4DFFA0]/[0.06] px-5 py-4 ${className}`}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-[#F4F6F8]">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#4DFFA0]" />
            {t("availability")}
          </p>
          <p className="mt-1 text-xs text-[#F4F6F8]/60">
            {t("availability_detail")}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button href={`/cv/${locale}`} variant="primary">
            {t("cta_cv")}
          </Button>
          <Button href={`/${locale}/about#contact`} variant="secondary">
            {t("cta_contact")}
          </Button>
        </div>
      </div>
    </section>
  );
}

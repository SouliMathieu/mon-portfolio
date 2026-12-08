"use client";

import { useTranslations } from "next-intl";

type AvailabilityBannerProps = {
  className?: string;
};

export default function AvailabilityBanner({
  className = "",
}: AvailabilityBannerProps) {
  const t = useTranslations("hero");

  return (
    <section
      aria-label={t("availability")}
      className={`flex items-start gap-3 border-l-2 border-[#4DFFA0]/70 py-1 pl-4 ${className}`}
    >
      <span
        aria-hidden="true"
        className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#4DFFA0]"
      />
      <div className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2">
        <p className="text-sm font-semibold text-[#F4F6F8]">
          {t("availability")}
        </p>
        <span aria-hidden="true" className="hidden text-[#F4F6F8]/30 sm:inline">
          ·
        </span>
        <p className="text-sm text-[#F4F6F8]/60">
          {t("availability_detail")}
        </p>
      </div>
    </section>
  );
}

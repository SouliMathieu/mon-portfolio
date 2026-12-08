"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { Download, ExternalLink, Eye, X } from "lucide-react";
import Button from "@/components/ui/Button";

type CvPreviewButtonProps = {
  locale: string;
};

export default function CvPreviewButton({ locale }: CvPreviewButtonProps) {
  const t = useTranslations("hero");
  const [isOpen, setIsOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const cvUrl = `/cv/${locale}`;

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  return (
    <>
      <Button
        type="button"
        variant="primary"
        onClick={() => setIsOpen(true)}
        aria-haspopup="dialog"
      >
        <Eye size={16} aria-hidden="true" />
        {t("cta_cv")}
      </Button>

      {isOpen && typeof document !== "undefined" && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#07111f]/85 p-3 backdrop-blur-sm sm:p-6"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cv-preview-title"
            aria-describedby="cv-preview-hint"
            className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#172638] shadow-2xl"
          >
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
              <div>
                <h2
                  id="cv-preview-title"
                  className="font-display text-lg font-semibold text-[#F4F6F8]"
                >
                  {t("cv_preview_title")}
                </h2>
                <p className="mt-0.5 text-xs text-[#F4F6F8]/50">
                  {t("cv_preview_subtitle")}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`${cvUrl}?download=1`}
                  download
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-2 text-xs font-medium text-[#F4F6F8]/80 transition-colors hover:border-[#4DFFA0]/50 hover:text-[#4DFFA0]"
                >
                  <Download size={14} aria-hidden="true" />
                  <span>{t("cv_download")}</span>
                </a>
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-2 text-xs font-medium text-[#F4F6F8]/80 transition-colors hover:border-[#4DFFA0]/50 hover:text-[#4DFFA0]"
                >
                  <ExternalLink size={14} aria-hidden="true" />
                  <span className="hidden sm:inline">{t("cv_new_tab")}</span>
                  <span className="sm:hidden">{t("cv_new_tab_short")}</span>
                </a>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label={t("cv_close")}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#F4F6F8]/70 transition-colors hover:border-white/30 hover:text-white"
                >
                  <X size={17} aria-hidden="true" />
                </button>
              </div>
            </header>

            <div className="min-h-0 flex-1 bg-[#263447]">
              <iframe
                key={locale}
                src={cvUrl}
                title={t("cv_preview_title")}
                className="h-[72vh] min-h-[320px] w-full border-0 bg-white"
              />
            </div>

            <footer
              id="cv-preview-hint"
              className="border-t border-white/10 px-4 py-2.5 text-xs text-[#F4F6F8]/55 sm:px-6"
            >
              {t("cv_preview_hint")}
            </footer>
          </section>
        </div>,
        document.body
      )}
    </>
  );
}

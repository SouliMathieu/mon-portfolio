"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Card from "@/components/ui/Card";

interface Highlight {
  title: string;
  period: string;
  description: string;
}

type HighlightsCarouselProps = {
  highlights: Highlight[];
  locale: string;
};

export default function HighlightsCarousel({
  highlights,
  locale,
}: HighlightsCarouselProps) {
  const [index, setIndex] = useState(0);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [isFocusPaused, setIsFocusPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isDocumentVisible, setIsDocumentVisible] = useState(
    () => typeof document === "undefined" || document.visibilityState === "visible"
  );
  const pointerInteraction = useRef(false);
  const shouldReduceMotion = useReducedMotion();
  const isFrench = locale === "fr";

  useEffect(() => {
    const updateVisibility = () => {
      setIsDocumentVisible(document.visibilityState === "visible");
    };

    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (
      highlights.length < 2 ||
      shouldReduceMotion ||
      isManuallyPaused ||
      isFocusPaused ||
      isHovered ||
      !isDocumentVisible
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % highlights.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [
    highlights.length,
    index,
    shouldReduceMotion,
    isManuallyPaused,
    isFocusPaused,
    isHovered,
    isDocumentVisible,
  ]);

  if (!highlights || highlights.length === 0) {
    return null;
  }

  const currentIndex = index % highlights.length;
  const current = highlights[currentIndex];

  const goPrev = () => {
    setIndex((value) => ((value % highlights.length) - 1 + highlights.length) % highlights.length);
  };

  const goNext = () => {
    setIndex((value) => (value + 1) % highlights.length);
  };

  const handleFocusLeave = (event: React.FocusEvent<HTMLElement>) => {
    const nextTarget = event.relatedTarget;
    if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
      setIsFocusPaused(false);
    }
  };

  const pauseLabel = isManuallyPaused || isFocusPaused
    ? (isFrench ? "Reprendre le défilement automatique" : "Resume automatic rotation")
    : (isFrench ? "Mettre en pause" : "Pause automatic rotation");

  return (
    <section
      className="mx-auto mt-10 w-full max-w-2xl sm:mt-16"
      role="region"
      aria-label={isFrench ? "Temps forts" : "Highlights"}
      aria-roledescription="carousel"
      aria-live="off"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onPointerDownCapture={() => {
        pointerInteraction.current = true;
        setIsFocusPaused(false);
      }}
      onPointerUpCapture={() => { pointerInteraction.current = false; }}
      onPointerCancelCapture={() => { pointerInteraction.current = false; }}
      onFocusCapture={() => {
        if (!pointerInteraction.current) setIsFocusPaused(true);
      }}
      onBlurCapture={handleFocusLeave}
    >
      <div className="flex items-center gap-2 sm:gap-4">
        {highlights.length > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label={isFrench ? "Temps fort précédent" : "Previous highlight"}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-offwhite/20 transition-colors hover:bg-offwhite/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ndvi sm:h-10 sm:w-10"
          >
            <ChevronLeft className="h-4 w-4 text-offwhite sm:h-5 sm:w-5" />
          </button>
        )}

        <Card className="flex min-h-[150px] min-w-0 flex-1 flex-col justify-center !p-4 sm:!p-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentIndex}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.24, ease: "easeOut" }}
            >
              <p className="mb-2 font-mono text-xs text-ndvi">
                {current.period}
              </p>
              <h3 className="mb-2 break-words font-display text-lg font-semibold text-offwhite sm:text-xl">
                {current.title}
              </h3>
              <p className="break-words text-sm leading-relaxed text-offwhite/70">
                {current.description}
              </p>
            </motion.div>
          </AnimatePresence>
        </Card>

        {highlights.length > 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label={isFrench ? "Temps fort suivant" : "Next highlight"}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-offwhite/20 transition-colors hover:bg-offwhite/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ndvi sm:h-10 sm:w-10"
          >
            <ChevronRight className="h-4 w-4 text-offwhite sm:h-5 sm:w-5" />
          </button>
        )}
      </div>

      {highlights.length > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <div className="flex items-center justify-center gap-2">
            {highlights.map((highlight, itemIndex) => (
              <button
                key={highlight.title + highlight.period + itemIndex}
                type="button"
                onClick={() => setIndex(itemIndex)}
                aria-label={
                  isFrench
                    ? `Afficher le temps fort ${itemIndex + 1}`
                    : `Show highlight ${itemIndex + 1}`
                }
                aria-pressed={itemIndex === currentIndex}
                className={`h-2 w-2 cursor-pointer rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ndvi focus-visible:ring-offset-2 focus-visible:ring-offset-navy ${
                  itemIndex === currentIndex ? "bg-ndvi" : "bg-offwhite/20"
                }`}
              />
            ))}
          </div>

          {!shouldReduceMotion && (
            <button
              type="button"
              onClick={() => {
                const paused = isManuallyPaused || isFocusPaused;
                setIsManuallyPaused(!paused);
                setIsFocusPaused(false);
              }}
              aria-label={pauseLabel}
              aria-pressed={isManuallyPaused || isFocusPaused}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/10 px-3 py-1 text-xs text-offwhite/60 transition-colors hover:border-ndvi/40 hover:text-ndvi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ndvi"
            >
              {isManuallyPaused || isFocusPaused ? (
                <Play className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Pause className="h-3 w-3" aria-hidden="true" />
              )}
              <span>{isManuallyPaused || isFocusPaused
                ? (isFrench ? "Reprendre" : "Play")
                : (isFrench ? "Pause" : "Pause")}
              </span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}

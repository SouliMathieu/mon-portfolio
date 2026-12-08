'use client';

import { useState } from 'react';
import Image from 'next/image';

type GalleryImage = { url: string; alt: string };

type Props = {
  images: GalleryImage[];
  locale: string;
};

export default function ProjectGallery({ images, locale }: Props) {
  const [active, setActive] = useState(0);
  const noSignal = locale === 'fr' ? 'PAS DE SIGNAL' : 'NO SIGNAL';

  if (images.length === 0) {
    return (
      <div className="flex aspect-video items-center justify-center rounded-3xl border border-white/10 bg-[#0F1720] text-[#F4F6F8]/20">
        <span className="font-mono text-xs">{noSignal}</span>
      </div>
    );
  }

  return (
    <div>
      {/* Hauteur fixe plutôt qu'un ratio figé : marche pour un
          screenshot mobile en portrait comme pour une capture desktop
          en paysage, sans jamais rogner l'image (object-contain). */}
      <div className="relative h-[min(65vh,360px)] min-h-[240px] overflow-hidden rounded-2xl border border-white/10 bg-[#0F1720] sm:h-[420px] sm:rounded-3xl md:h-[560px]">
        <Image
          src={images[active].url}
          alt={images[active].alt}
          fill
          className="object-contain"
          sizes="(max-width: 768px) 100vw, 900px"
          priority
        />
      </div>

      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-2 sm:mt-4 sm:gap-3">
          {images.map((img, i) => (
            <button
              key={img.url + i}
              onClick={() => setActive(i)}
              aria-label={`${locale === 'fr' ? 'Image' : 'Image'} ${i + 1}`}
              aria-pressed={i === active}
              className={`relative h-14 w-20 shrink-0 sm:h-16 sm:w-24 overflow-hidden rounded-xl border bg-[#0F1720] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4DFFA0]/50 ${
                i === active ? 'border-[#4DFFA0]' : 'border-white/10 hover:border-white/25'
              }`}
            >
              <Image src={img.url} alt="" fill className="object-contain" sizes="96px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
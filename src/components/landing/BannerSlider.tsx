"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "@/components/ui/AppImage";
import type { Banner } from "@/lib/api/banners";

const AUTOPLAY_MS = 5000;
const SWIPE_THRESHOLD = 50;

function BannerLink({ href, className, children, label }: { href: string; className?: string; children: ReactNode; label?: string }) {
  const external = /^https?:\/\//i.test(href);
  if (external) {
    return (
      <a href={href} className={className} aria-label={label} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} aria-label={label}>
      {children}
    </Link>
  );
}

export default function BannerSlider({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const count = banners.length;
  const hasMobileImages = banners.some((b) => b.mobileImageUrl);

  const go = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);

  useEffect(() => {
    if (count < 2 || paused) return;
    const timer = setTimeout(() => go(index + 1), AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [index, paused, count, go]);

  if (count === 0) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured offers"
      className="page-container pt-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) > SWIPE_THRESHOLD) go(index + (delta < 0 ? 1 : -1));
      }}
    >
      <div
        className={`relative w-full overflow-hidden rounded-[1.5rem] bg-crema md:aspect-[1920/700] md:rounded-[2rem] ${
          hasMobileImages ? "aspect-[4/5]" : "aspect-[1920/700] min-h-[260px]"
        }`}
      >
        {banners.map((banner, i) => {
          const active = i === index;
          const hasText = banner.showText && (banner.title || banner.subtitle || banner.description || banner.buttonText);
          const wholeSlideLink = banner.linkUrl && !banner.buttonText;

          const slide = (
            <>
              <Image
                src={banner.imageUrl}
                alt={banner.title}
                fill
                priority={i === 0}
                sizes="(min-width: 1280px) 1280px, 100vw"
                className={`object-cover object-center ${banner.mobileImageUrl ? "hidden md:block" : ""}`}
              />
              {banner.mobileImageUrl ? (
                <Image
                  src={banner.mobileImageUrl}
                  alt={banner.title}
                  fill
                  priority={i === 0}
                  sizes="100vw"
                  className="object-cover object-center md:hidden"
                />
              ) : null}

              {hasText ? (
                <>
                  <div className="absolute inset-0 bg-gradient-to-t from-espresso/80 via-espresso/30 to-transparent md:bg-gradient-to-r md:from-espresso/80 md:via-espresso/40" />
                  <div className="absolute inset-0 flex items-end md:items-center">
                    <div className="max-w-xl px-6 pb-12 md:px-14 md:pb-0">
                      {banner.subtitle ? (
                        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-caramel">{banner.subtitle}</p>
                      ) : null}
                      {/* Not an h1: the page's h1 lives in the Hero below. */}
                      <h2 className="font-heading text-3xl leading-tight text-cream md:text-5xl">{banner.title}</h2>
                      {banner.description ? (
                        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-crema/90 md:text-lg">{banner.description}</p>
                      ) : null}
                      {banner.buttonText && banner.linkUrl ? (
                        <BannerLink
                          href={banner.linkUrl}
                          className="group mt-6 inline-flex items-center gap-2 rounded-full bg-caffia px-6 py-3 text-sm font-semibold text-cream shadow-lg transition-colors hover:bg-caffia-dark"
                        >
                          {banner.buttonText}
                          <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                        </BannerLink>
                      ) : null}
                    </div>
                  </div>
                </>
              ) : null}
            </>
          );

          return (
            <div
              key={banner.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={!active}
              inert={!active}
              className={`absolute inset-0 transition-opacity duration-700 ${active ? "opacity-100" : "pointer-events-none opacity-0"}`}
            >
              {wholeSlideLink ? (
                <BannerLink href={banner.linkUrl!} label={banner.title} className="absolute inset-0 block">
                  {slide}
                </BannerLink>
              ) : (
                slide
              )}
            </div>
          );
        })}

        {count > 1 ? (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous banner"
              className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/80 p-2 text-espresso shadow backdrop-blur transition hover:bg-white md:block"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next banner"
              className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/80 p-2 text-espresso shadow backdrop-blur transition hover:bg-white md:block"
            >
              <ChevronRight size={20} />
            </button>
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
              {banners.map((banner, i) => (
                <button
                  key={banner.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Go to banner ${i + 1}`}
                  aria-current={i === index}
                  className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-cream" : "w-2 bg-cream/50 hover:bg-cream/80"}`}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}

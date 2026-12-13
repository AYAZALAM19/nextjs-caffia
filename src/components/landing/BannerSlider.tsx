"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { cloudinaryLoader, isCloudinaryUrl } from "@/components/ui/AppImage";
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

// <picture> lets the browser download only the image that matches the screen width.
function BannerImage({ banner, first }: { banner: Banner; first: boolean }) {
  const alt = [banner.title, banner.subtitle].filter(Boolean).join(" - ");
  const propsFor = (src: string) =>
    getImageProps({
      src,
      alt,
      fill: true,
      sizes: "100vw",
      loader: isCloudinaryUrl(src) ? cloudinaryLoader : undefined,
      // The first banner is the largest element on screen (LCP); the rest can wait.
      loading: first ? "eager" : "lazy",
      fetchPriority: first ? "high" : "auto",
    }).props;
  const mobile = banner.mobileImageUrl ? propsFor(banner.mobileImageUrl) : null;
  const desktop = propsFor(banner.imageUrl);

  return (
    <picture>
      {mobile ? <source media="(max-width: 767px)" srcSet={mobile.srcSet ?? mobile.src} sizes="100vw" /> : null}
      <img {...desktop} alt={alt} className="object-cover object-center" />
    </picture>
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
      className="w-full"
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
        className={`relative w-full overflow-hidden bg-crema md:aspect-[1920/700] ${
          hasMobileImages ? "aspect-[4/5]" : "aspect-[1920/700] min-h-[260px]"
        }`}
      >
        {banners.map((banner, i) => {
          const active = i === index;
          const hasText = banner.showText && (banner.title || banner.subtitle || banner.description || banner.buttonText);
          const wholeSlideLink = banner.linkUrl && !banner.buttonText;

          const slide = (
            <>
              <BannerImage banner={banner} first={i === 0} />

              {hasText ? (
                <>
                  <div className="absolute inset-0 bg-gradient-to-t from-espresso/80 via-espresso/30 to-transparent md:bg-gradient-to-r md:from-espresso/80 md:via-espresso/40" />
                  <div className="absolute inset-0 flex items-end md:items-center">
                    <div className="max-w-xl px-6 pb-12 md:px-20 md:pb-0">
                      {banner.subtitle ? (
                        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-caramel">{banner.subtitle}</p>
                      ) : null}
                      {/* Not an h1: the page's h1 is the sr-only one in app/page.tsx. */}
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
            <div className="absolute bottom-2 right-2 flex gap-1.5 md:bottom-5 md:right-8 md:gap-3">
              {banners.map((banner, i) => (
                <button
                  key={banner.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Go to banner ${i + 1}`}
                  aria-current={i === index}
                  className={`flex size-6 items-center justify-center rounded-full border-2 text-[11px] font-bold shadow backdrop-blur transition md:size-9 md:text-sm ${
                    i === index
                      ? "border-white bg-white text-espresso"
                      : "border-white/60 bg-espresso/40 text-white hover:bg-espresso/60"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}

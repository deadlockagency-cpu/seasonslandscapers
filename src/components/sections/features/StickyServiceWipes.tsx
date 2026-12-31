"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import Media from "@/components/kit/Media";
import CharacterStaggerButton from "@/components/library/osmo/buttons/CharacterStaggerButton";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export type StickyServiceWipesButton = {
  text: string;
  href: string;
};

export type StickyServiceWipesItem = {
  eyebrow?: string;
  badge?: string;
  serif?: string;
  title: string;
  price?: string;
  period?: string;
  description: string;
  imageSrc: string;
  imageAlt?: string;
  imagePosition?: string;
  points?: string[];
  primaryButton?: StickyServiceWipesButton;
  secondaryButton?: StickyServiceWipesButton;
};

export type StickyServiceWipesProps = {
  items: StickyServiceWipesItem[];
  className?: string;
  ariaLabel?: string;
};

const StickyServiceWipes = ({ items, className, ariaLabel = "Services" }: StickyServiceWipesProps) => {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || items.length === 0) return;

      const mm = gsap.matchMedia();
      mm.add(
        { desktop: "(min-width: 55rem)", reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          const { desktop, reduce } = ctx.conditions as { desktop: boolean; reduce: boolean };
          const q = (sel: string) => gsap.utils.toArray<HTMLElement>(sel, root);
          const copies = q("[data-copy]");
          const inners = q("[data-copy-inner]");
          const pics = q("[data-pic]");
          const images = q("[data-pic-image]");
          const mobileImages = q("[data-mobile-image]");

          if (!desktop) {
            if (reduce) return;
            mobileImages.forEach((img) => {
              gsap.fromTo(
                img,
                { scale: 1.15, yPercent: -6 },
                {
                  yPercent: 6,
                  ease: "none",
                  scrollTrigger: {
                    trigger: img.parentElement,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 0.2,
                  },
                },
              );
            });
            return;
          }

          if (reduce) {
            gsap.set(pics, { opacity: (i) => (i === 0 ? 1 : 0) });
            copies.forEach((copy, i) => {
              ScrollTrigger.create({
                trigger: copy,
                start: "top 60%",
                end: "bottom 60%",
                onToggle: (self) => {
                  if (self.isActive) gsap.set(pics, { opacity: (n) => (n === i ? 1 : 0) });
                },
              });
            });
            return;
          }

          pics.forEach((pic, i) => {
            if (i === 0) return;
            gsap.fromTo(
              pic,
              { clipPath: "inset(100% 0% 0% 0%)" },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                ease: "none",
                scrollTrigger: {
                  trigger: copies[i],
                  start: "top bottom",
                  end: "top top",
                  scrub: 0.2,
                },
              },
            );
          });

          images.forEach((img, i) => {
            gsap.fromTo(
              img,
              { scale: 1.18 },
              {
                scale: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: copies[i],
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.2,
                },
              },
            );
          });

          inners.forEach((inner, i) => {
            if (i === inners.length - 1) return;
            gsap.fromTo(
              inner,
              { autoAlpha: 1 },
              {
                autoAlpha: 0,
                ease: "none",
                scrollTrigger: {
                  trigger: copies[i],
                  start: "center 30%",
                  end: "bottom top",
                  scrub: 0.2,
                },
              },
            );
          });

          inners.forEach((inner, i) => {
            gsap.from(inner.children, {
              y: 36,
              autoAlpha: 0,
              duration: 0.85,
              ease: "power3.out",
              stagger: 0.08,
              scrollTrigger: {
                trigger: copies[i],
                start: "top 68%",
                toggleActions: "play none none reverse",
              },
            });
          });
        },
      );

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [items.length] },
  );

  return (
    <section
      ref={rootRef}
      aria-label={ariaLabel}
      data-scene
      className={cn(
        "relative w-full border-t border-current/15 bg-secondary text-secondary-foreground lg:grid lg:grid-cols-2",
        className,
      )}
    >
      <div className="flex flex-col gap-[clamp(3.5rem,8vw,5rem)] px-[var(--gutter)] py-[var(--section-space)] lg:gap-0 lg:p-0">
        {items.map((item, i) => {
          const itemKey = `${item.title}-${item.eyebrow ?? i}`;
          return (
            <div
              key={itemKey}
              data-copy
              className="relative flex flex-col gap-7 border-b border-current/15 pb-[clamp(3.5rem,8vw,5rem)] last:border-b-0 last:pb-0 lg:min-h-svh lg:justify-center lg:border-b-0 lg:py-[clamp(3rem,6vw,5rem)] lg:pl-[max(var(--gutter),calc((100vw-var(--max-w))/2))] lg:pr-[clamp(2rem,5vw,4.5rem)]"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-card)] bg-muted lg:hidden">
                <Media
                  data-mobile-image
                  src={item.imageSrc}
                  alt={item.imageAlt ?? item.title}
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: item.imagePosition }}
                  className="size-full object-cover"
                />
              </div>

              <div data-copy-inner className="flex w-full max-w-[34rem] flex-col items-start">
                <div className="mb-[clamp(1rem,2vw,1.5rem)] flex w-full flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-current/20 pb-3">
                  <div className="flex items-baseline gap-3">
                    <span
                      aria-hidden="true"
                      className="font-serif text-[length:var(--text-body-lg)] italic leading-none opacity-75 tabular-nums"
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {item.eyebrow && (
                      <p className="text-[length:var(--text-label)] font-medium uppercase leading-none tracking-[var(--label-tracking)] opacity-80">
                        {item.eyebrow}
                      </p>
                    )}
                  </div>
                  {item.badge ? (
                    <p className="font-serif text-[length:var(--text-body)] italic leading-none opacity-85">
                      {item.badge}
                    </p>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="font-serif text-[length:var(--text-small)] italic leading-none opacity-65 tabular-nums"
                    >
                      {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                    </span>
                  )}
                </div>

                <h2 className="flex flex-col text-balance text-[length:clamp(2.5rem,1.4rem+3.4vw,4.5rem)] leading-[0.9] [overflow-wrap:anywhere]">
                  {item.serif && (
                    <span className="font-serif font-normal uppercase tracking-[-0.01em] opacity-80 [font-stretch:100%]">
                      {item.serif}
                    </span>
                  )}
                  <span className="font-[number:var(--heading-weight)] uppercase tracking-[var(--heading-tracking)] [font-family:var(--font-heading)] [font-stretch:78%]">
                    {item.title}
                  </span>
                </h2>

                {(item.price || item.period) && (
                  <div className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    {item.price && (
                      <p className="text-[length:clamp(1.75rem,1.35rem+1.4vw,2.75rem)] font-[number:var(--heading-weight)] uppercase leading-none tracking-[var(--heading-tracking)] tabular-nums [font-family:var(--font-heading)] [font-stretch:78%]">
                        {item.price}
                      </p>
                    )}
                    {item.period && (
                      <p className="font-serif text-[length:var(--text-body-lg)] italic leading-none opacity-80">
                        {item.period}
                      </p>
                    )}
                  </div>
                )}

                <p className="mt-5 max-w-[28rem] text-pretty text-[length:var(--text-body-lg)] leading-[1.45] opacity-85">
                  {item.description}
                </p>

                {item.points && item.points.length > 0 && (
                  <ul className="mt-7 grid w-full grid-cols-1 gap-x-6 gap-y-3 border-t border-current/20 pt-5 sm:grid-cols-2">
                    {item.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                        />
                        <p className="text-[length:var(--text-small)] leading-[1.35] opacity-90 [overflow-wrap:anywhere]">
                          {point}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}

                {(item.primaryButton || item.secondaryButton) && (
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    {item.primaryButton && (
                      <CharacterStaggerButton
                        unstyled
                        text={item.primaryButton.text}
                        href={item.primaryButton.href}
                        className="btn-primary"
                      />
                    )}
                    {item.secondaryButton && (
                      <CharacterStaggerButton
                        unstyled
                        text={item.secondaryButton.text}
                        href={item.secondaryButton.href}
                        className="btn-secondary"
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="hidden lg:block">
        <div className="sticky top-0 h-svh overflow-hidden bg-muted">
          {items.map((item, i) => {
            const itemKey = `pic-${item.title}-${item.eyebrow ?? i}`;
            return (
              <div
                key={itemKey}
                data-pic
                style={{ zIndex: i }}
                className="absolute inset-0 overflow-hidden"
              >
                <Media
                  data-pic-image
                  src={item.imageSrc}
                  alt={item.imageAlt ?? item.title}
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: item.imagePosition }}
                  className="size-full object-cover"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default StickyServiceWipes;

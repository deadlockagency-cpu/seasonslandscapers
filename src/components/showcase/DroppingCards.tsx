"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Draggable } from "gsap/Draggable";
import { CustomEase } from "gsap/CustomEase";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import Media from "@/components/kit/Media";
import CharacterStaggerButton from "@/components/library/osmo/buttons/CharacterStaggerButton";

gsap.registerPlugin(Draggable, CustomEase, useGSAP);

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export type DroppingCardCta = {
  text: string;
  href: string;
};

export type DroppingCard = {
  name: string;
  price?: string;
  period?: string;
  description?: string;
  features?: string[];
  featured?: boolean;
  badge?: string;
  imageSrc?: string;
  imageAlt?: string;
  imagePosition?: string;
  cta?: DroppingCardCta;
};

export type DroppingCardsProps = {
  items: DroppingCard[];
  visibleCount?: number;
  duration?: number;
  dragThresholdPercent?: number;
  ariaLabel?: string;
  className?: string;
  onActiveChange?: (index: number) => void;
};

const NON_FEATURED_TONES = [
  "bg-card text-card-foreground shadow-[0_1.25rem_3rem_-1.25rem_color-mix(in_srgb,var(--foreground)_24%,transparent),inset_0_0_0_1px_color-mix(in_srgb,currentColor_14%,transparent)]",
  "bg-accent text-accent-foreground shadow-[0_1.25rem_3rem_-1.25rem_color-mix(in_srgb,var(--foreground)_28%,transparent),inset_0_0_0_1px_color-mix(in_srgb,currentColor_16%,transparent)]",
] as const;

const FEATURED_TONE =
  "bg-primary text-primary-foreground shadow-[0_1.5rem_3.25rem_-1.25rem_color-mix(in_srgb,var(--foreground)_40%,transparent),inset_0_0_0_1px_color-mix(in_srgb,var(--primary-foreground)_16%,transparent)]";

const getCardTone = (item: DroppingCard, nonFeaturedIndex: number) =>
  item.featured ? FEATURED_TONE : NON_FEATURED_TONES[nonFeaturedIndex % NON_FEATURED_TONES.length];

const MIN_TOTAL_FOR_LOOP = 5;

const DroppingCards = ({
  items,
  visibleCount = 3,
  duration = 0.72,
  dragThresholdPercent = 18,
  ariaLabel = "Care plan stack",
  className,
  onActiveChange,
}: DroppingCardsProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const collectionRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const countRef = useRef<HTMLParagraphElement>(null);
  const onActiveChangeRef = useRef(onActiveChange);
  const itemsRef = useRef(items);

  useEffect(() => {
    onActiveChangeRef.current = onActiveChange;
    itemsRef.current = items;
  }, [onActiveChange, items]);

  const count = items.length;
  const effectiveVisible = Math.min(Math.max(1, visibleCount), Math.max(1, count));
  const total = count >= 3 && count < MIN_TOTAL_FOR_LOOP ? Math.ceil(MIN_TOTAL_FOR_LOOP / count) * count : count;

  const itemTones = items.reduce<{ tones: string[]; nonFeatured: number }>(
    (acc, item) => {
      if (item.featured) {
        acc.tones.push(FEATURED_TONE);
      } else {
        acc.tones.push(getCardTone(item, acc.nonFeatured));
        acc.nonFeatured += 1;
      }
      return acc;
    },
    { tones: [], nonFeatured: 0 },
  ).tones;

  useGSAP(
    () => {
      const stackEl = ref.current;
      const collectionEl = collectionRef.current;
      const list = listRef.current;
      const nextBtn = nextRef.current;
      const prevBtn = prevRef.current;
      if (!stackEl || !collectionEl || !list || !nextBtn || !prevBtn) return;

      const cards = Array.from(list.querySelectorAll<HTMLElement>("[data-card]"));
      if (cards.length < 2) return;

      if (!CustomEase.get("osmo")) CustomEase.create("osmo", "0.625, 0.05, 0, 1");
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const dur = reduce ? 0.01 : duration;
      const length = cards.length;
      let activeIndex = 0;
      let isAnimating = false;
      let dragCard: HTMLElement | null = null;
      let draggable: Draggable | null = null;
      let limitX = 1;
      let limitY = 1;
      let stepX = 0;
      let stepY = 0;
      let isInView = false;

      const mod = (n: number, m: number) => ((n % m) + m) % m;
      const cardAt = (offset: number) => cards[mod(activeIndex + offset, length)];

      const updateCountLabel = () => {
        const displayIdx = mod(activeIndex, count);
        if (countRef.current) {
          const item = itemsRef.current[displayIdx];
          countRef.current.textContent = `${String(displayIdx + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
          if (item?.name) {
            countRef.current.setAttribute("aria-label", `Plan ${displayIdx + 1} of ${count}: ${item.name}`);
          }
        }
        onActiveChangeRef.current?.(displayIdx);
      };

      const updateOffsets = () => {
        const styles = getComputedStyle(collectionEl);
        const padRight = parseFloat(styles.paddingRight) || 0;
        const padLeft = parseFloat(styles.paddingLeft) || 0;
        const padBottom = parseFloat(styles.paddingBottom) || 0;
        const padTop = parseFloat(styles.paddingTop) || 0;
        const steps = Math.max(1, effectiveVisible - 1);
        stepX = (Math.max(padRight, padLeft) / steps) * (padLeft > padRight ? -1 : 1);
        stepY = (Math.max(padBottom, padTop) / steps) * (padTop > padBottom ? -1 : 1);
      };

      const magnetize = (raw: number, limit: number) =>
        (Math.sign(raw) || 1) * limit * Math.tanh(Math.abs(raw) / limit);

      const applyState = () => {
        updateOffsets();
        cards.forEach((card) => {
          gsap.set(card, {
            opacity: 0,
            pointerEvents: "none",
            zIndex: 0,
            x: 0,
            y: 0,
            xPercent: 0,
            yPercent: 0,
            rotation: 0,
            scale: 1,
            touchAction: "auto",
          });
          card.setAttribute("aria-hidden", "true");
          card.querySelectorAll<HTMLElement>("a, button").forEach((el) => {
            el.setAttribute("tabindex", "-1");
          });
        });

        for (let depth = 0; depth < effectiveVisible; depth++) {
          const card = cardAt(depth);
          gsap.set(card, {
            opacity: 1,
            zIndex: 999 - depth,
            pointerEvents: depth === 0 ? "auto" : "none",
            x: stepX * depth,
            y: stepY * depth,
            scale: 1,
          });
        }

        dragCard = cardAt(0);
        dragCard.setAttribute("aria-hidden", "false");
        dragCard.querySelectorAll<HTMLElement>("a, button").forEach((el) => {
          el.removeAttribute("tabindex");
        });
        gsap.set(dragCard, { touchAction: "none" });
        const rect = dragCard.getBoundingClientRect();
        limitX = rect.width || 1;
        limitY = rect.height || 1;

        draggable?.kill();
        const card = dragCard;
        [draggable] = Draggable.create(card, {
          type: "x,y",
          inertia: false,
          dragClickables: false,
          minimumMovement: 6,
          onPress() {
            if (isAnimating) return;
            gsap.killTweensOf(card);
            gsap.set(card, { zIndex: 2000, opacity: 1 });
          },
          onDrag() {
            if (isAnimating) return;
            const mx = magnetize(this.x, limitX);
            const my = magnetize(this.y, limitY);
            const tilt = reduce ? 0 : (mx / limitX) * 6;
            gsap.set(card, { x: mx, y: my, rotation: tilt, opacity: 1 });
          },
          onRelease() {
            if (isAnimating) return;
            const currentX = Number(gsap.getProperty(card, "x"));
            const currentY = Number(gsap.getProperty(card, "y"));
            const moved = Math.max(
              (Math.abs(currentX) / limitX) * 100,
              (Math.abs(currentY) / limitY) * 100,
            );
            if (moved >= dragThresholdPercent) {
              animateNext(true, currentX, currentY);
              return;
            }
            gsap.to(card, {
              x: 0,
              y: 0,
              rotation: 0,
              opacity: 1,
              duration: reduce ? 0.01 : 0.9,
              ease: "elastic.out(1, 0.72)",
              onComplete: applyState,
            });
          },
        });

        updateCountLabel();
      };

      const animateNext = (fromDrag = false, releaseX = 0, releaseY = 0) => {
        if (isAnimating) return;
        isAnimating = true;
        const outgoing = cardAt(0);
        const incomingBack = cardAt(effectiveVisible);
        const tl = gsap.timeline({
          defaults: { duration: dur, ease: "osmo" },
          onComplete: () => {
            activeIndex = mod(activeIndex + 1, length);
            applyState();
            isAnimating = false;
          },
        });

        gsap.set(outgoing, { zIndex: 2000, opacity: 1 });
        if (fromDrag) gsap.set(outgoing, { x: releaseX, y: releaseY });
        tl.to(outgoing, { yPercent: 135, rotation: fromDrag ? (releaseX >= 0 ? 7 : -7) : 2.5 }, 0);
        tl.to(outgoing, { opacity: 0, duration: dur * 0.25, ease: "none" }, dur * 0.35);

        for (let depth = 1; depth < effectiveVisible; depth++) {
          tl.to(
            cardAt(depth),
            {
              zIndex: 999 - (depth - 1),
              x: stepX * (depth - 1),
              y: stepY * (depth - 1),
            },
            0,
          );
        }

        if (length > effectiveVisible) {
          gsap.set(incomingBack, {
            opacity: 0,
            zIndex: 999 - effectiveVisible,
            x: stepX * effectiveVisible,
            y: stepY * effectiveVisible,
          });
          tl.to(
            incomingBack,
            {
              opacity: 1,
              x: stepX * (effectiveVisible - 1),
              y: stepY * (effectiveVisible - 1),
            },
            0,
          );
        }
      };

      const animatePrev = () => {
        if (isAnimating) return;
        isAnimating = true;
        const incomingTop = cardAt(-1);
        const leavingBack = cardAt(effectiveVisible - 1);
        const tl = gsap.timeline({
          defaults: { duration: dur, ease: "osmo" },
          onComplete: () => {
            activeIndex = mod(activeIndex - 1, length);
            applyState();
            isAnimating = false;
          },
        });

        gsap.set(leavingBack, { zIndex: 1 });
        gsap.set(incomingTop, {
          opacity: 0,
          x: 0,
          y: 0,
          xPercent: 0,
          yPercent: -125,
          rotation: -2,
          scale: 1,
          zIndex: 2000,
        });
        tl.to(incomingTop, { yPercent: 0, rotation: 0 }, 0);
        tl.to(incomingTop, { opacity: 1, duration: dur * 0.22, ease: "none" }, dur * 0.26);

        for (let depth = 0; depth < effectiveVisible - 1; depth++) {
          tl.to(
            cardAt(depth),
            {
              zIndex: 999 - (depth + 1),
              x: stepX * (depth + 1),
              y: stepY * (depth + 1),
            },
            0,
          );
        }

        if (length > effectiveVisible) {
          tl.to(
            leavingBack,
            {
              opacity: 0,
              x: stepX * effectiveVisible,
              y: stepY * effectiveVisible,
            },
            0,
          );
        }
      };

      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isInView = entry.isIntersecting && entry.intersectionRatio >= 0.45;
          });
        },
        { threshold: [0, 0.45, 1] },
      );
      io.observe(stackEl);

      const onKeyDown = (e: KeyboardEvent) => {
        if (!isInView || isAnimating) return;
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase() ?? "";
        if (tag === "input" || tag === "textarea" || tag === "select" || target?.isContentEditable) return;
        if (e.key === "ArrowRight") {
          e.preventDefault();
          animateNext(false);
        }
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          animatePrev();
        }
      };
      window.addEventListener("keydown", onKeyDown);

      const onNext = () => animateNext(false);
      nextBtn.addEventListener("click", onNext);
      prevBtn.addEventListener("click", animatePrev);

      const ro = new ResizeObserver(() => {
        if (!isAnimating) applyState();
      });
      ro.observe(stackEl);

      applyState();

      return () => {
        io.disconnect();
        ro.disconnect();
        window.removeEventListener("keydown", onKeyDown);
        nextBtn.removeEventListener("click", onNext);
        prevBtn.removeEventListener("click", animatePrev);
        draggable?.kill();
      };
    },
    { scope: ref, dependencies: [total, effectiveVisible, duration, dragThresholdPercent, count] },
  );

  if (count === 0) return null;

  return (
    <div
      ref={ref}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      className={cn("flex w-full flex-col", className)}
    >
      <div
        ref={collectionRef}
        className="mx-auto w-full max-w-[66rem] pb-[2.75rem] pr-[1.75rem] md:pb-[3.5rem] md:pr-[3.5rem]"
      >
        <div ref={listRef} className="relative grid w-full grid-cols-1 grid-rows-1">
          {Array.from({ length: total }, (_, i) => {
            const sourceIndex = i % count;
            const item = items[sourceIndex];
            const planLabel = String(sourceIndex + 1).padStart(2, "0");
            const cardKey = `${item.name}-${i}`;
            const hasImage = Boolean(item.imageSrc);

            return (
              <div
                key={cardKey}
                data-card
                className="relative col-start-1 row-start-1 w-full min-w-0 origin-top-left select-none will-change-[transform,opacity]"
              >
                <div
                  className={cn(
                    "flex h-full w-full cursor-grab flex-col-reverse overflow-hidden rounded-[var(--radius-card)] p-[clamp(0.875rem,2vw,1.35rem)] active:cursor-grabbing md:min-h-[29rem] md:flex-row md:gap-[clamp(1.25rem,2.5vw,2.25rem)] lg:min-h-[32rem]",
                    itemTones[sourceIndex],
                  )}
                >
                  <div
                    className={cn(
                      "flex min-w-0 flex-1 flex-col gap-[clamp(1rem,1.8vw,1.35rem)] pt-[clamp(1rem,2vw,1.35rem)] md:p-[clamp(0.75rem,1.5vw,1.35rem)]",
                      hasImage ? "md:w-[53%]" : "w-full",
                    )}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-current/20 pb-3">
                      <div className="flex items-baseline gap-2.5">
                        <span
                          aria-hidden="true"
                          className="font-serif text-[length:var(--text-body-lg)] italic leading-none opacity-75 tabular-nums"
                        >
                          {planLabel}
                        </span>
                        <p className="text-[length:var(--text-label)] font-medium uppercase leading-none tracking-[var(--label-tracking)] opacity-85">
                          {item.name}
                        </p>
                      </div>
                      {item.badge ? (
                        <p className="font-serif text-[length:var(--text-body)] italic leading-none opacity-90">
                          {item.badge}
                        </p>
                      ) : (
                        <span
                          aria-hidden="true"
                          className="font-serif text-[length:var(--text-small)] italic leading-none opacity-65 tabular-nums"
                        >
                          {planLabel} / {String(count).padStart(2, "0")}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      {item.price && (
                        <h3 className="text-balance text-[length:clamp(1.9rem,1.35rem+2vw,3.35rem)] font-[number:var(--heading-weight)] uppercase leading-[0.94] tracking-[var(--heading-tracking)] tabular-nums [font-family:var(--font-heading)] [font-stretch:78%] [overflow-wrap:anywhere]">
                          {item.price}
                        </h3>
                      )}
                      {item.period && (
                        <p className="font-serif text-[length:var(--text-body-lg)] italic leading-none opacity-80">
                          {item.period}
                        </p>
                      )}
                    </div>

                    {item.description && (
                      <p className="max-w-[28rem] text-pretty text-[length:var(--text-body)] leading-[1.45] opacity-85 md:text-[length:var(--text-body-lg)]">
                        {item.description}
                      </p>
                    )}

                    {item.features && item.features.length > 0 && (
                      <ul className="grid grid-cols-1 gap-x-5 gap-y-2.5 border-t border-current/18 pt-4 sm:grid-cols-2">
                        {item.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-[0.45em] size-1.5 shrink-0 rounded-full bg-current opacity-70"
                            />
                            <p className="text-[length:var(--text-small)] leading-[1.35] opacity-90 [overflow-wrap:anywhere]">
                              {feature}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}

                    {item.cta && (
                      <div
                        className="mt-auto pt-2"
                        onPointerDown={(e) => e.stopPropagation()}
                      >
                        <CharacterStaggerButton
                          unstyled
                          text={item.cta.text}
                          href={item.cta.href}
                          className={cn(
                            "w-full sm:w-auto",
                            item.featured
                              ? "btn-secondary bg-primary-foreground/12 hover:bg-primary-foreground/20"
                              : "btn-primary",
                          )}
                        />
                      </div>
                    )}
                  </div>

                  {hasImage && item.imageSrc && (
                    <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[var(--radius-image)] bg-muted md:aspect-auto md:w-[47%] md:flex-1">
                      <Media
                        src={item.imageSrc}
                        alt={item.imageAlt ?? item.name}
                        draggable={false}
                        loading="lazy"
                        decoding="async"
                        style={{ objectPosition: item.imagePosition }}
                        className="pointer-events-none size-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {count > 1 && (
        <nav
          aria-label="Care plan navigation"
          className="mt-7 flex items-center justify-between gap-4 border-t border-current/15 pt-5"
        >
          <p
            ref={countRef}
            aria-live="polite"
            className="font-serif text-[length:var(--text-body-lg)] italic leading-none opacity-80 tabular-nums"
          >
            01 / {String(count).padStart(2, "0")}
          </p>

          <div className="flex items-center gap-2.5">
            <button
              ref={prevRef}
              type="button"
              aria-label="Previous care plan"
              className="btn-secondary size-11 min-h-0 rounded-full !p-0"
            >
              <ArrowLeft className="size-4" strokeWidth={1.6} />
            </button>
            <button
              ref={nextRef}
              type="button"
              aria-label="Next care plan"
              className="btn-primary size-11 min-h-0 rounded-full !p-0"
            >
              <ArrowRight className="size-4" strokeWidth={1.6} />
            </button>
          </div>
        </nav>
      )}
    </div>
  );
};

export default DroppingCards;

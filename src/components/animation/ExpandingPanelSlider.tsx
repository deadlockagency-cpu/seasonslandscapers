"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import Media from "@/components/kit/Media";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const EASE = [0.65, 0, 0.35, 1] as const;
const DURATION = 0.65;
const GAP = 8;
const ACTIVE_SIZE = 0.6;
const INTRO_EASE = [0.16, 1, 0.3, 1] as const;

export type ExpandingPanelSliderLink = {
  text: string;
  href: string;
};

export type ExpandingPanelSliderItem = {
  eyebrow?: string;
  serif?: string;
  title: string;
  description: string;
  link?: ExpandingPanelSliderLink;
} & (
  | { imageSrc: string; imageAlt?: string; imagePosition?: string; videoSrc?: never }
  | { videoSrc: string; imageSrc?: never; imageAlt?: never; imagePosition?: never }
);

export type ExpandingPanelSliderProps = {
  items: ExpandingPanelSliderItem[];
  intro?: boolean;
  shade?: "blur" | "gradient";
  panelsClassName?: string;
  ariaLabel?: string;
  className?: string;
  activeIndex?: number;
  onActiveChange?: (index: number) => void;
};

const parseRadiusPx = (el: HTMLElement): number => {
  const raw = getComputedStyle(el).getPropertyValue("--radius-card").trim();
  if (!raw) return 8;
  const num = Number.parseFloat(raw);
  if (Number.isNaN(num)) return 8;
  if (raw.endsWith("rem")) {
    const rootSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    return Math.round(num * rootSize * 10) / 10;
  }
  return num;
};

const ExpandingPanelSlider = ({
  items,
  intro = true,
  shade = "blur",
  panelsClassName = "h-[38rem] md:h-[clamp(26rem,62svh,38rem)]",
  ariaLabel = "Featured projects",
  className,
  activeIndex: controlledActiveIndex,
  onActiveChange,
}: ExpandingPanelSliderProps) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0, isVertical: false, radius: 8 });
  const [internalActive, setInternalActive] = useState(0);
  const isInView = useInView(viewportRef, { once: true, margin: "0px 0px -15% 0px" });
  const reduceMotion = useReducedMotion() || !intro;
  const isShown = isInView || !!reduceMotion;
  const count = items.length;
  const rawActive = controlledActiveIndex ?? internalActive;
  const safeActive = count > 0 ? ((rawActive % count) + count) % count : 0;

  const setActiveIndex = (next: number | ((prev: number) => number)) => {
    const resolved = typeof next === "function" ? next(safeActive) : next;
    const normalized = count > 0 ? ((resolved % count) + count) % count : 0;
    setInternalActive(normalized);
    onActiveChange?.(normalized);
  };

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const measure = () => {
      setSize({
        width: viewport.offsetWidth,
        height: viewport.offsetHeight,
        isVertical: window.innerWidth < 768,
        radius: parseRadiusPx(viewport),
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  if (count === 0) return null;

  const goPrev = () => setActiveIndex((index) => (index - 1 + count) % count);
  const goNext = () => setActiveIndex((index) => (index + 1) % count);

  const onRegionKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      goPrev();
    } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      goNext();
    }
  };

  const { width, height, isVertical, radius } = size;
  const length = isVertical ? height : width;
  const activeRatio = count === 1 ? 1 : ACTIVE_SIZE;
  const slideSize = length * activeRatio;
  const narrowSize = count > 1 ? Math.max(0, (length - slideSize - (count - 1) * GAP) / (count - 1)) : 0;

  let start = 0;
  const slots = items.map((_, index) => {
    const slotSize = index === safeActive ? slideSize : narrowSize;
    const slot = { offset: start + slotSize / 2 - slideSize / 2, clip: (slideSize - slotSize) / 2 };
    start += slotSize + GAP;
    return slot;
  });

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onKeyDown={onRegionKeyDown}
      className={cn("relative w-full", className)}
    >
      <div ref={viewportRef} className={cn("relative w-full overflow-hidden", panelsClassName)}>
        {width > 0 &&
          items.map((item, index) => {
            const isActive = index === safeActive;
            const itemKey = `${item.title}-${item.eyebrow ?? index}`;
            const label = String(index + 1).padStart(2, "0");

            return (
              <motion.div
                key={itemKey}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${count}: ${item.title}`}
                aria-current={isActive ? "true" : undefined}
                tabIndex={0}
                onClick={() => setActiveIndex(index)}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setActiveIndex(index);
                  }
                }}
                initial={false}
                animate={
                  isVertical
                    ? { x: 0, y: slots[index].offset, clipPath: `inset(${slots[index].clip}px 0px round ${radius}px)` }
                    : { x: slots[index].offset, y: 0, clipPath: `inset(0px ${slots[index].clip}px round ${radius}px)` }
                }
                transition={{ duration: reduceMotion ? 0 : DURATION, ease: EASE }}
                style={{
                  width: isVertical ? "100%" : slideSize,
                  height: isVertical ? slideSize : "100%",
                  zIndex: isActive ? 10 : 5,
                }}
                className="group absolute left-0 top-0 cursor-pointer select-none overflow-hidden bg-muted outline-none will-change-transform focus-visible:ring-2 focus-visible:ring-ring"
              >
                <motion.div
                  initial={reduceMotion ? false : { y: "100%" }}
                  animate={isShown ? { y: "0%" } : undefined}
                  transition={{ duration: 1.2, ease: INTRO_EASE, delay: index * 0.1 }}
                  className="absolute inset-0 overflow-hidden"
                >
                  <motion.div
                    initial={reduceMotion ? false : { scale: 1.3 }}
                    animate={isShown ? { scale: 1 } : undefined}
                    transition={{ duration: 1.6, ease: INTRO_EASE, delay: index * 0.1 }}
                    className="absolute inset-0"
                  >
                    {item.videoSrc ? (
                      <video
                        src={item.videoSrc}
                        aria-label={item.title}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="absolute inset-0 size-full object-cover"
                      />
                    ) : (
                      <Media
                        src={item.imageSrc}
                        alt={item.imageAlt ?? item.title}
                        draggable={false}
                        loading="lazy"
                        decoding="async"
                        style={{ objectPosition: item.imagePosition }}
                        className="absolute inset-0 size-full object-cover"
                      />
                    )}
                  </motion.div>

                  {/* Scrim for readable typography over bright outdoor photography */}
                  {shade === "blur" ? (
                    <>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-x-px -bottom-px h-3/5 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-x-px -bottom-px h-2/5 backdrop-blur-lg [mask-image:linear-gradient(to_bottom,transparent,black_65%)]"
                      />
                    </>
                  ) : (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-x-px -bottom-px h-3/5 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
                    />
                  )}

                  {/* Collapsed strip index cue */}
                  {!isActive && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/30 p-3 md:inset-x-0 md:top-auto md:bottom-0 md:items-end md:bg-transparent md:p-5"
                    >
                      <span className="font-serif text-[length:var(--text-body-lg)] italic leading-none text-white/95 tabular-nums transition-transform duration-300 group-hover:-translate-y-0.5 md:text-white/90">
                        {label}
                      </span>
                    </div>
                  )}

                  {/* Active panel details */}
                  <div className="absolute inset-x-0 bottom-0 z-20 p-[clamp(1.15rem,2.5vw,2.25rem)]">
                    <motion.div
                      aria-hidden={!isActive}
                      initial={false}
                      animate={{ opacity: isActive && isShown ? 1 : 0, y: isActive && isShown ? "0em" : "0.45em" }}
                      transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.645, 0.045, 0.355, 1], delay: isActive && !reduceMotion ? 0.32 : 0 }}
                      className={cn("flex flex-col items-start gap-2.5 text-white", !isActive && "pointer-events-none")}
                    >
                      <div className="flex items-baseline gap-3">
                        <span aria-hidden="true" className="font-serif text-[length:var(--text-body)] italic leading-none text-white/80 tabular-nums">
                          {label}
                        </span>
                        {item.eyebrow && (
                          <p className="text-[length:var(--text-label)] font-medium uppercase leading-none tracking-[var(--label-tracking)] text-white/80">
                            {item.eyebrow}
                          </p>
                        )}
                      </div>

                      <h3 className="flex flex-wrap items-baseline gap-x-2.5 text-balance text-[length:clamp(1.75rem,1.25rem+1.8vw,3rem)] leading-[0.9] text-white [overflow-wrap:anywhere]">
                        {item.serif && (
                          <span className="font-serif font-normal uppercase tracking-[-0.01em] text-white/85 [font-stretch:100%]">
                            {item.serif}
                          </span>
                        )}
                        <span className="font-[number:var(--heading-weight)] uppercase tracking-[var(--heading-tracking)] [font-family:var(--font-heading)] [font-stretch:78%]">
                          {item.title}
                        </span>
                      </h3>

                      <p className="max-w-[28rem] text-pretty text-[length:var(--text-small)] leading-[1.45] text-white/90 md:text-[length:var(--text-body)]">
                        {item.description}
                      </p>

                      {item.link && (
                        <a
                          href={item.link.href}
                          tabIndex={isActive ? undefined : -1}
                          onClick={(event) => event.stopPropagation()}
                          className="btn-link mt-1 text-white"
                        >
                          {item.link.text}
                          <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 fill-none stroke-current stroke-[1.5]">
                            <path d="M3 9 9 3M4 3h5v5" />
                          </svg>
                        </a>
                      )}
                    </motion.div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
      </div>

      {count > 1 && (
        <motion.nav
          aria-label="Slider navigation"
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={isShown ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.9, ease: INTRO_EASE, delay: count * 0.1 + 0.15 }}
          className="mt-7 flex items-center justify-between gap-4 border-t border-current/15 pt-5"
        >
          <p aria-live="polite" className="font-serif text-[length:var(--text-body-lg)] italic leading-none opacity-80 tabular-nums">
            {String(safeActive + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            <span className="sr-only"> — {items[safeActive]?.title}</span>
          </p>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Previous project"
              onClick={goPrev}
              className="btn-secondary size-11 min-h-0 rounded-full !p-0"
            >
              <ArrowLeft className="size-4" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              aria-label="Next project"
              onClick={goNext}
              className="btn-primary size-11 min-h-0 rounded-full !p-0"
            >
              <ArrowRight className="size-4" strokeWidth={1.6} />
            </button>
          </div>
        </motion.nav>
      )}
    </div>
  );
};

export default ExpandingPanelSlider;

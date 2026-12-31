"use client";

import { useRef, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import JetexTitle from "@/components/kit/JetexTitle";
import ExpandingPanelSlider, { type ExpandingPanelSliderItem } from "@/components/animation/ExpandingPanelSlider";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export type ProjectsExpandingPanelsProps = {
  heavyTitle?: string;
  serifTitle?: string;
  description?: string;
  items: ExpandingPanelSliderItem[];
  shade?: "blur" | "gradient";
  ariaLabel?: string;
  className?: string;
};

const ProjectsExpandingPanels = ({
  heavyTitle = "Project",
  serifTitle = "showcase",
  description,
  items,
  shade = "blur",
  ariaLabel,
  className,
}: ProjectsExpandingPanelsProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollEnabled = !reduceMotion && items.length > 1;
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (!scrollEnabled) return;
    const next = Math.min(items.length - 1, Math.max(0, Math.floor(latest * items.length)));
    setActiveIndex((prev) => (prev === next ? prev : next));
  });

  const current = items[activeIndex];

  return (
    <section
      ref={sectionRef}
      aria-label={ariaLabel ?? [heavyTitle, serifTitle].filter(Boolean).join(" ")}
      style={scrollEnabled ? { minHeight: `${items.length * 70}svh` } : undefined}
      className={cn(
        "relative border-b border-current/12 text-foreground",
        !scrollEnabled && "py-[var(--section-space)]",
        className,
      )}
    >
      <div
        className={cn(
          scrollEnabled && "sticky top-0 flex min-h-svh flex-col justify-center py-[clamp(2.5rem,5vw,4rem)]",
        )}
      >
        <div className="mx-auto w-[var(--container)]">
          <div className="mb-[clamp(2rem,5vw,3.5rem)] flex flex-col gap-[clamp(1rem,2vw,1.5rem)] lg:flex-row lg:items-end lg:justify-between">
            <JetexTitle heavy={heavyTitle} serif={serifTitle} />
            <div className="flex flex-col gap-2 lg:items-end lg:text-right">
              {current && (
                <p className="text-[length:var(--text-label)] font-medium uppercase leading-none tracking-[var(--label-tracking)] text-muted-foreground">
                  {current.eyebrow ?? "Selected work"} · {String(activeIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                </p>
              )}
              {description && (
                <p className="max-w-[26rem] text-pretty text-[length:var(--text-body)] leading-[1.5] text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
          </div>

          <ExpandingPanelSlider
            items={items}
            shade={shade}
            activeIndex={activeIndex}
            ariaLabel={ariaLabel ?? [heavyTitle, serifTitle].filter(Boolean).join(" ")}
            onActiveChange={setActiveIndex}
          />
        </div>
      </div>
    </section>
  );
};

export default ProjectsExpandingPanels;

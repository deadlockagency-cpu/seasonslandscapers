"use client";

import { useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import JetexTitle from "@/components/kit/JetexTitle";
import DroppingCards, { type DroppingCard } from "@/components/showcase/DroppingCards";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type Tier = DroppingCard;

type PricingSilverTiersProps = {
  heavyTitle?: string;
  serifTitle?: string;
  description?: string;
  items?: Tier[];
  ariaLabel?: string;
  className?: string;
};

const defaultItems: Tier[] = [
  { name: "Essential", price: "$1,200", period: "per month", description: "A simple start.", features: ["First feature", "Second feature", "Third feature", "Fourth feature"], cta: { text: "Choose plan", href: "#contact" } },
  { name: "Signature", price: "$2,400", period: "per month", description: "Our most chosen plan.", features: ["First feature", "Second feature", "Third feature", "Fourth feature"], featured: true, cta: { text: "Choose plan", href: "#contact" } },
  { name: "Private", price: "$4,800", period: "per month", description: "Everything, handled.", features: ["First feature", "Second feature", "Third feature", "Fourth feature"], cta: { text: "Choose plan", href: "#contact" } },
];

const PricingSilverTiers = ({
  heavyTitle = "Choose",
  serifTitle = "Your plan",
  description,
  items = defaultItems,
  ariaLabel,
  className,
}: PricingSilverTiersProps) => {
  const list = items.slice(0, 6);
  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = list.length > 0 ? activeIndex % list.length : 0;
  const current = list[safeIndex];

  return (
    <section
      aria-label={ariaLabel ?? [heavyTitle, serifTitle].filter(Boolean).join(" ")}
      className={cn("relative overflow-hidden py-[var(--section-space)] text-foreground", className)}
    >
      <div className="mx-auto w-[var(--container)]">
        <div className="mb-[clamp(2.25rem,5vw,4rem)] flex flex-col gap-[clamp(1rem,2vw,1.5rem)] lg:flex-row lg:items-end lg:justify-between">
          <JetexTitle heavy={heavyTitle} serif={serifTitle} />
          <div className="flex flex-col gap-2 lg:items-end lg:text-right">
            {current && (
              <p className="text-[length:var(--text-label)] font-medium uppercase leading-none tracking-[var(--label-tracking)] text-muted-foreground">
                {current.name} · {String(safeIndex + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}
              </p>
            )}
            {description && (
              <p className="max-w-[26rem] text-pretty text-[length:var(--text-body)] leading-[1.5] text-muted-foreground">
                {description}
              </p>
            )}
          </div>
        </div>

        <DroppingCards
          items={list}
          visibleCount={Math.min(3, list.length)}
          ariaLabel={ariaLabel ?? [heavyTitle, serifTitle].filter(Boolean).join(" ")}
          onActiveChange={setActiveIndex}
        />
      </div>
    </section>
  );
};

export default PricingSilverTiers;

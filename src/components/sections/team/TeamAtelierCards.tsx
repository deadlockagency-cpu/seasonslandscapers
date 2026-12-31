"use client";

import { motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import JetexTitle from "@/components/kit/JetexTitle";
import { useKitMotion } from "@/components/kit/kitMotion";
import Media from "@/components/kit/Media";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export type TeamMember = {
  name: string;
  role: string;
  imageSrc: string;
  imageAlt?: string;
};

type TeamAtelierCardsProps = {
  eyebrow?: string;
  heavyTitle?: string;
  serifTitle?: string;
  description?: string;
  items: TeamMember[];
  ariaLabel?: string;
  className?: string;
};

const TeamAtelierCards = ({
  eyebrow = "The atelier",
  heavyTitle = "People who tend",
  serifTitle = "the work.",
  description,
  items,
  ariaLabel,
  className,
}: TeamAtelierCardsProps) => {
  const reduce = useReducedMotion();
  const kit = useKitMotion();

  if (items.length === 0) return null;

  return (
    <section
      aria-label={ariaLabel ?? [heavyTitle, serifTitle].filter(Boolean).join(" ")}
      className={cn("relative border-t border-current/12 py-[var(--section-space)] text-foreground", className)}
    >
      <div className="mx-auto w-[var(--container)]">
        <div className="mb-[clamp(2.25rem,5vw,4rem)] flex flex-col gap-[clamp(1rem,2vw,1.5rem)] lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-3">
            {eyebrow && (
              <p className="text-[length:var(--text-label)] font-medium uppercase leading-none tracking-[var(--label-tracking)] text-muted-foreground">
                {eyebrow}
              </p>
            )}
            <JetexTitle heavy={heavyTitle} serif={serifTitle} />
          </div>
          {description && (
            <p className="max-w-[26rem] text-pretty text-[length:var(--text-body)] leading-[1.5] text-muted-foreground lg:text-right">
              {description}
            </p>
          )}
        </div>

        <ul className="grid grid-cols-1 gap-[var(--gap)] sm:grid-cols-2 lg:grid-cols-3">
          {items.map((member, i) => (
            <motion.li
              key={member.name}
              initial={reduce ? false : { opacity: 0, y: kit.distance }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: kit.base, ease: kit.ease, delay: i * 0.08 }}
              className="group relative aspect-[3/4] overflow-hidden rounded-[var(--radius-card)] bg-muted shadow-[0_1.25rem_3rem_-1.25rem_color-mix(in_srgb,var(--foreground)_22%,transparent)]"
            >
              <Media
                src={member.imageSrc}
                alt={member.imageAlt ?? `${member.name} — ${member.role}`}
                loading="lazy"
                decoding="async"
                className="size-full object-cover object-top transition-transform duration-[1200ms] ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/30 to-transparent"
              />
              <div className="absolute inset-x-3 bottom-3 rounded-[var(--radius-image)] bg-background/88 px-5 py-4 text-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)] backdrop-blur-md">
                <p className="text-[length:var(--text-h3)] font-[number:var(--heading-weight)] uppercase leading-[1] tracking-[var(--heading-tracking)] [font-family:var(--font-heading)] [font-stretch:78%]">
                  {member.name}
                </p>
                <p className="mt-1.5 text-[length:var(--text-label)] font-medium uppercase leading-none tracking-[var(--label-tracking)] text-muted-foreground">
                  {member.role}
                </p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default TeamAtelierCards;

import { motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import JetexTitle from "@/components/kit/JetexTitle";
import ColorBlockReveal from "@/components/animation/ColorBlockReveal";
import { useKitMotion } from "@/components/kit/kitMotion";
import WindGrassBackground from "@/components/showcase/WindGrassBackground";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

type Link = { label: string; href?: string };

type FooterTabPanelProps = {
  titleHeavy?: string;
  brand?: string;
  logoSrc?: string;
  titleSerif?: string;
  imageSrc?: string;
  imageAlt?: string;
  pagesTitle?: string;
  pages?: Link[];
  socialsTitle?: string;
  socials?: Link[];
  buttonText?: string;
  buttonHref?: string;
  legal?: Link[];
  signaturePath?: string;
  ariaLabel?: string;
  className?: string;
};

const SIGNATURE =
  "M8 86 C 30 40 52 8 46 30 S 30 96 44 88 S 78 20 92 14 S 70 92 84 86 S 120 40 132 44 S 118 84 132 80 S 168 36 178 40 S 162 82 178 78 S 214 38 226 44 S 212 82 228 76 S 270 46 292 52";

const FooterTabPanel = ({
  titleHeavy = "A legacy",
  brand,
  logoSrc,
  titleSerif = "in motion.",
  imageSrc,
  imageAlt = "",
  pagesTitle = "Pages",
  pages = [{ label: "Home", href: "#" }, { label: "The journey", href: "#" }, { label: "Press", href: "#" }, { label: "Enquiries", href: "#" }],
  socialsTitle = "Follow",
  socials = [{ label: "X", href: "#" }, { label: "LinkedIn", href: "#" }, { label: "Instagram", href: "#" }],
  buttonText = "Enquire",
  buttonHref = "#contact",
  legal = [{ label: "Privacy policy", href: "#" }, { label: "Terms", href: "#" }],
  signaturePath = SIGNATURE,
  ariaLabel,
  className,
}: FooterTabPanelProps) => {
  const reduce = useReducedMotion();
  const kit = useKitMotion();

  const linkList = (title: string, links: Link[], align: string) =>
    links.length > 0 && (
      <nav aria-label={title} className={cn("relative z-10 flex flex-col items-center gap-3 text-center", align)}>
        {title && <p className="text-[length:var(--text-label)] font-semibold uppercase tracking-[var(--label-tracking)] text-foreground/70">{title}</p>}
        <ul className="flex flex-col items-center gap-1.5">
          {links.map((link, index) => {
            const isLongInfo = link.label.length > 28;
            return (
              <li key={index}>
                <a
                  href={link.href ?? "#"}
                  className={cn(
                    "block max-w-[26rem] text-balance [overflow-wrap:anywhere] transition-opacity duration-[var(--dur-fast)] hover:opacity-65",
                    isLongInfo
                      ? "text-[length:var(--text-body)] font-medium leading-[1.4] text-foreground/80"
                      : "text-[length:var(--text-h3)] font-[number:var(--heading-weight)] uppercase leading-[1.08] [font-stretch:78%]",
                  )}
                >
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    );

  return (
    <footer aria-label={ariaLabel ?? "Footer"} className={cn("relative bg-secondary p-0 text-secondary-foreground", className)}>
      <div className="relative isolate flex min-h-svh flex-col justify-between overflow-hidden rounded-none bg-background text-foreground">
        <WindGrassBackground
          decorative
          tone="light"
          colors={["#2d7a31", "#5eb847", "#b8e986"]}
          haze="#f6f4ef"
          className="pointer-events-none absolute inset-0 h-full w-full bg-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--background)_72%,transparent)_0%,color-mix(in_srgb,var(--background)_42%,transparent)_38%,color-mix(in_srgb,var(--background)_14%,transparent)_70%,transparent_100%)]"
        />
        <div className="relative z-10 flex flex-1 flex-col justify-center overflow-hidden pb-[clamp(4.25rem,6svh,5.25rem)] text-foreground">
          <div className="relative mx-auto flex w-[var(--container)] flex-col items-center pt-[clamp(2rem,4svh,3.5rem)]">
            <div className="flex flex-col items-center">
              {logoSrc ? (
                <img src={logoSrc} alt={brand ?? ""} loading="lazy" decoding="async" className="mb-[clamp(0.75rem,1.8svh,1.25rem)] block h-[clamp(3.5rem,5vw,4.75rem)] w-auto max-w-[20rem] rounded-[var(--radius-image)] object-contain" />
              ) : (
                brand && <p className="mb-[clamp(0.75rem,1.8svh,1.25rem)] text-[length:var(--text-label)] font-medium uppercase leading-[1.2] tracking-[var(--label-tracking)] text-foreground/75">{brand}</p>
              )}
              <JetexTitle heavy={titleHeavy} serif={titleSerif} align="center" className="text-[length:var(--text-display)]" />
              <svg aria-hidden viewBox="0 0 300 100" className="pointer-events-none mt-[clamp(0.5rem,1.2svh,0.85rem)] w-[clamp(7.5rem,14vw,11.5rem)] text-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <motion.path
                  d={signaturePath}
                  initial={reduce ? false : { pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 1.8, ease: kit.ease, delay: 0.3 }}
                />
              </svg>
            </div>

            <div
              className={cn(
                "relative mt-[clamp(1.5rem,3svh,2.5rem)] grid w-full gap-x-[clamp(2rem,6vw,6rem)] gap-y-[clamp(1.5rem,4vw,2.5rem)]",
                imageSrc
                  ? "grid-cols-2 items-end lg:grid-cols-[1fr_minmax(0,26rem)_1fr]"
                  : "max-w-[56rem] grid-cols-1 items-start pb-[clamp(0.5rem,1.5svh,1rem)] sm:grid-cols-2",
              )}
            >
              {linkList(pagesTitle, pages, imageSrc ? "lg:mb-[clamp(6rem,12vw,10rem)]" : "")}
              {imageSrc && (
                <ColorBlockReveal
                  src={imageSrc}
                  alt={imageAlt}
                  direction="right"
                  colorClassName="bg-current"
                  contentClassName="object-top"
                  className="z-10 col-span-2 row-start-2 mx-auto aspect-[4/5] w-[min(100%,18rem)] [mask-image:radial-gradient(75%_85%_at_50%_45%,black_55%,transparent_100%)] lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:w-full"
                />
              )}
              {linkList(socialsTitle, socials, imageSrc ? "lg:col-start-3 lg:row-start-1 lg:mb-[clamp(6rem,12vw,10rem)]" : "")}
            </div>
          </div>

          {buttonText && (
            <div className="absolute inset-x-0 bottom-[clamp(0.75rem,2svh,1.5rem)] z-20 flex justify-center">
              <a href={buttonHref} className="btn-primary shadow-[0_0.75rem_2rem_color-mix(in_srgb,var(--primary)_28%,transparent)]">
                <p className="btn-label">{buttonText}</p>
                <svg aria-hidden viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M3 9 L9 3 M4 3 H9 V8" />
                </svg>
              </a>
            </div>
          )}
        </div>
        {legal.length > 0 && (
          <div className="relative z-10 flex justify-center px-[clamp(1rem,2.5vw,2rem)] pb-[clamp(0.75rem,1.8vw,1.25rem)] lg:justify-end">
            <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-full bg-background/70 px-4 py-1.5 backdrop-blur-sm">
              {legal.map((link, index) => (
                <li key={index}>
                  <a href={link.href ?? "#"} className="text-[length:var(--text-label)] font-bold uppercase tracking-[var(--label-tracking)] text-foreground/85 transition-colors duration-[var(--dur-fast)] hover:text-foreground">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </footer>
  );
};

export default FooterTabPanel;

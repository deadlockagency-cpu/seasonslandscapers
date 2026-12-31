import { Outlet } from "react-router-dom";
import NavbarMonogramSilverMedia from "@/components/navbars/NavbarMonogramSilverMedia";
import FooterTabPanel from "@/components/sections/footer/FooterTabPanel";

export default function Layout() {
  return (
    <div className="relative isolate min-h-svh flex flex-col bg-background text-foreground" data-button="pill" data-card="filled" data-pattern="contour">
      <header data-webild-section="Header">
        <NavbarMonogramSilverMedia
          brand="Seasons Landscapers"
          navItems={[
            {
              name: "Services",
              href: "#services"
            },
            {
              name: "Projects",
              href: "#projects"
            },
            {
              name: "Maintenance",
              href: "#services"
            },
            {
              name: "About",
              href: "#about"
            },
            {
              name: "Contact",
              href: "#contact-visit-slab"
            }
          ]}
          primaryButton={{
            text: "Book a Site Visit",
            href: "#contact-visit-slab"
          }}
          contact={[
            {
              label: "seasonslandscapersinfo@gmail.com",
              href: "mailto:seasonslandscapersinfo@gmail.com"
            },
            {
              label: "+91 821-7777927",
              href: "tel:+918217777927"
            },
            {
              label: "5929, Opp. Pushkarni School, Vijaynagar 2nd Stage, Mysuru, Karnataka 570017",
              href: "#contact-visit-slab"
            }
          ]}
          logoSrc="/images/logo.png"
        />
      </header>
      <main className="flex-grow" data-button="pill" data-card="filled" data-pattern="contour">
        <Outlet />
      </main>
      <footer data-webild-section="Footer" id="footer" data-section="footer">
        <FooterTabPanel
          titleHeavy="A legacy"
          titleSerif="written in green."
          pagesTitle="Explore"
          pages={[
            {
              label: "Services",
              href: "#services"
            },
            {
              label: "Projects",
              href: "#projects"
            },
            {
              label: "Process",
              href: "#process-two-voice-steps"
            },
            {
              label: "About",
              href: "#about"
            },
            {
              label: "Contact",
              href: "#contact-visit-slab"
            }
          ]}
          socialsTitle="Studio & follow"
          socials={[
            {
              label: "+91 9900053707",
              href: "tel:+919900053707"
            },
            {
              label: "+91 821-7777927",
              href: "tel:+918217777927"
            },
            {
              label: "seasonslandscapersinfo@gmail.com",
              href: "mailto:seasonslandscapersinfo@gmail.com"
            },
            {
              label: "Instagram",
              href: "https://www.instagram.com/seasonslandscapers/"
            }
          ]}
          buttonText="Begin your project"
          buttonHref="#contact-visit-slab"
          legal={[
            {
              label: "© 2026 Seasons Landscapers. All rights reserved.",
              href: "#hero"
            },
            {
              label: "Privacy policy",
              href: "#"
            },
            {
              label: "Terms & conditions",
              href: "#"
            }
          ]}
          logoSrc="/images/logo.png"
        />
      </footer>
    </div>
  );
}

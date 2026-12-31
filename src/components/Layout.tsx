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
              label: "Email us",
              href: "#contact-visit-slab"
            },
            {
              label: "Call us",
              href: "#contact-visit-slab"
            },
            {
              label: "5929, Opp. Pushkarni School, Vijaynagar 2nd Stage, Mysuru, Karnataka 570017",
              href: "#contact-visit-slab"
            }
          ]}
          logoSrc="https://storage.googleapis.com/webild/users/user_3NXkQvzCzodOpCCunHriFsxMAuy/uploaded-1798646122825-kcoyq480.jpg"
        />
      </header>
      <main className="flex-grow" data-button="pill" data-card="filled" data-pattern="contour">
        <Outlet />
      </main>
      <footer data-webild-section="Footer" id="footer" data-section="footer">
        <FooterTabPanel
          titleHeavy="Rooted in"
          titleSerif="calm design."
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
              label: "Maintenance",
              href: "#services"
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
              label: "5929, Opp. Pushkarni School, Vijaynagar 2nd Stage, Mysuru, Karnataka 570017",
              href: "#contact-visit-slab"
            },
            {
              label: "Mon–Sun, 8:00 AM – 9:00 PM",
              href: "#contact-visit-slab"
            },
            {
              label: "Instagram",
              href: "#"
            },
            {
              label: "LinkedIn",
              href: "#"
            }
          ]}
          buttonText="Book a site visit"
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
            },
            {
              label: "Plant replacement guarantee",
              href: "#services"
            }
          ]}
          logoSrc="https://storage.googleapis.com/webild/users/user_3NXkQvzCzodOpCCunHriFsxMAuy/uploaded-1798646122825-kcoyq480.jpg"
        />
      </footer>
    </div>
  );
}

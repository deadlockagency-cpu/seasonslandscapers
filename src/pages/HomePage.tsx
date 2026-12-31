import HeroLawnMower from "@/components/sections/hero/HeroLawnMower";
import MetricsSignatureCount from "@/components/sections/metrics/MetricsSignatureCount";
import StickyServiceWipes from "@/components/sections/features/StickyServiceWipes";
import ProjectsExpandingPanels from "@/components/sections/gallery/ProjectsExpandingPanels";
import ProcessTwoVoiceSteps from "@/components/sections/features/ProcessTwoVoiceSteps";
import AboutTwoVoiceStatement from "@/components/sections/about/AboutTwoVoiceStatement";
import TeamAtelierCards from "@/components/sections/team/TeamAtelierCards";
import ContactVisitSlab from "@/components/sections/contact/ContactVisitSlab";
import ContourLinesBackground from "@/components/backgrounds/ContourLinesBackground";
import LoaderMonogramDrawMedia from "@/components/loaders/LoaderMonogramDrawMedia";

export default function HomePage() {
  return (
    <>
      <ContourLinesBackground
        className="text-foreground/8"
      />

      <LoaderMonogramDrawMedia
        label="Seasons Landscapers"
        onComplete={() => {}}
      />

      <div id="hero" data-webild-section="HeroLawnMower" data-webild-section-id="HeroLawnMower-1" data-section="hero" data-scene>
        <HeroLawnMower
          introDelay={2.4}
          eyebrow="SeasonsLandscapers · Landscape Design"
          title="Landscapes that breathe"
          serifTitle="gardens that endure."
          primaryButton={{
            text: "Begin your project",
            href: "#contact-visit-slab"
          }}
          secondaryButton={{
            text: "Explore services",
            href: "#services"
          }}
          tagline="A boutique design–build studio shaping private estates, architectural gardens, and contemplative outdoor environments"
          ariaLabel="Seasons Landscapers introduction"
          desktopLanes={6}
          mobileLanes={4}
          scrollLengthVh={300}
          scrollHint="Scroll to mow"
        />
      </div>

      <div id="metrics-signature-count" data-webild-section="MetricsSignatureCount" data-webild-section-id="MetricsSignatureCount-1" data-section="metrics-signature-count">
        <MetricsSignatureCount
          title="A complete"
          serifTitle="design–build studio."
          description="Six disciplines under one roof, so every leaf, stone, and lumen of light answers to a single curatorial vision."
          items={[
            {
              value: 22,
              label: "Landscape architects, horticulturists, masons & arborists"
            },
            {
              value: 12,
              label: "Private commissions accepted each year"
            },
            {
              value: 6,
              label: "Design–build disciplines under one roof"
            }
          ]}
        />
      </div>

      <div id="services" data-webild-section="StickyServiceWipes" data-webild-section-id="StickyServiceWipes-1" data-section="services" data-scene>
        <StickyServiceWipes
          ariaLabel="Our craft and services"
          items={[
            {
              eyebrow: "Our craft",
              serif: "Landscape",
              title: "Architecture",
              description: "Master planning, grading, and planting design for residential estates and private retreats.",
              points: [
                "Slope, drainage & sun-path mapping",
                "Soil structure & views",
                "Circulation & planting balance",
                "Long-term seasonal maturity"
              ],
              imageSrc: "/images/service-landscape.jpeg",
              imageAlt: "Landscape Architecture master planning and planting design",
              primaryButton: {
                text: "Begin your project",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Our craft",
              serif: "Living",
              title: "Bio Pool",
              description: "Natural swimming pools and living water systems filtered through plants, stone, and balanced ecology.",
              points: [
                "Planted regeneration zones",
                "Biological filtration ecology",
                "Natural stone edges",
                "Calm year-round water clarity"
              ],
              imageSrc: "/images/service-biopool.jpeg",
              imageAlt: "Natural Bio Pool with stone edges and living plants",
              primaryButton: {
                text: "Begin your project",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Our craft",
              serif: "Outdoor",
              title: "Living",
              description: "Pergolas, fire elements, and summer kitchens — rooms without ceilings, made for slow evenings.",
              points: [
                "Custom pergolas & shade",
                "Fire elements & lounges",
                "Dining terraces & kitchens",
                "Seamless home extension"
              ],
              imageSrc: "/images/service-outdoor.jpeg",
              imageAlt: "Outdoor living terrace and pergola lounge",
              primaryButton: {
                text: "Begin your project",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Our craft",
              serif: "Architectural",
              title: "Lighting",
              description: "Layered, low-voltage moonlight schemes that turn gardens into nocturnal sculpture.",
              points: [
                "Tree canopy uplighting",
                "Pathway & step safety",
                "Water reflection accents",
                "Glare-free low-voltage warmth"
              ],
              imageSrc: "/images/service-lighting.jpeg",
              imageAlt: "Architectural garden lighting at dusk",
              primaryButton: {
                text: "Begin your project",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Stewardship",
              title: "Estate Maintenance",
              price: "From ₹2,500/mo",
              period: "Year-round care",
              description: "Year-round horticultural stewardship by a dedicated team of arborists and gardeners.",
              points: [
                "Seasonal pruning & editing",
                "Soil health & organic care",
                "Irrigation & lawn management",
                "Plant replacement guarantee"
              ],
              imageSrc: "/images/service-maintenance.jpeg",
              imageAlt: "Dedicated estate garden maintenance and pruning",
              primaryButton: {
                text: "Start care plan",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Smart systems",
              title: "Plant Automation",
              price: "Custom",
              period: "Precision control",
              description: "Smart irrigation, misting, and plant-care systems that keep gardens healthy with precise control.",
              points: [
                "Smart irrigation zones",
                "Soil-moisture sensing",
                "Timed misting & pump control",
                "Seasonal weather schedules"
              ],
              imageSrc: "/images/service-automation.jpeg",
              imageAlt: "Automated smart garden irrigation and misting",
              primaryButton: {
                text: "Book a site visit",
                href: "#contact-visit-slab"
              }
            }
          ]}
        />
      </div>

      <div id="projects" data-webild-section="ProjectsExpandingPanels" data-webild-section-id="ProjectsExpandingPanels-1" data-section="projects">
        <ProjectsExpandingPanels
          heavyTitle="Project"
          serifTitle="showcase"
          ariaLabel="Project showcase"
          items={[
            {
              eyebrow: "Featured Estate · 2024",
              serif: "Layered",
              title: "Atmosphere",
              description: "A layered indoor-outdoor planting story with sculptural greens, soft light, and intimate garden views.",
              imageSrc: "/images/project-atmosphere.jpg",
              imageAlt: "Atmosphere estate landscape project",
              link: {
                text: "Begin your project",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Campus Landscape · 2026",
              serif: "Indus",
              title: "International Schools",
              description: "A campus landscape shaped for daily student life, shaded movement, and a polished institutional arrival.",
              imageSrc: "/images/project-indus.jpg",
              imageAlt: "Indus International Schools campus landscape",
              link: {
                text: "Begin your project",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Structured Calm · 2025",
              serif: "Garden",
              title: "Sankalp",
              description: "A thoughtfully organized garden project focused on clean circulation, healthy planting, and long-term care.",
              imageSrc: "/images/project-sankalp.jpg",
              imageAlt: "Sankalp residential garden project",
              link: {
                text: "Begin your project",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Hospitality Landscape · 2025",
              serif: "Arrival",
              title: "Pelicanpub",
              description: "A character-rich landscape with generous planting, warm gathering spaces, and a memorable arrival experience.",
              imageSrc: "/images/project-pelicanpub.jpg",
              imageAlt: "Pelicanpub hospitality landscape",
              link: {
                text: "Begin your project",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Garden Rhythm · 2023",
              serif: "Graceful",
              title: "Grandserene",
              description: "A graceful landscape setting with strong garden rhythm, mature planting character, and quiet architectural balance.",
              imageSrc: "/images/project-grandserene.jpg",
              imageAlt: "Grandserene landscape project",
              link: {
                text: "Begin your project",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Outdoor Living · 2024",
              serif: "Vibrant",
              title: "Sapa",
              description: "A vibrant landscape with layered plant palettes, garden detail, and a strong connection to outdoor living.",
              imageSrc: "/images/project-sapa.jpg",
              imageAlt: "Sapa outdoor living landscape",
              link: {
                text: "Begin your project",
                href: "#contact-visit-slab"
              }
            }
          ]}
        />
      </div>

      <div id="process-two-voice-steps" data-webild-section="ProcessTwoVoiceSteps" data-webild-section-id="ProcessTwoVoiceSteps-1" data-section="process-two-voice-steps">
        <ProcessTwoVoiceSteps
          title="From soil to"
          serifTitle="season"
          items={[
            {
              title: "Listen",
              description: "We walk your site, map sun and wind, check drainage, and test soil health first."
            },
            {
              title: "Design",
              description: "Review a scaled layout, materials, irrigation plan, and micro-climate plant list."
            },
            {
              title: "Build",
              description: "Our crew handles grading, masonry, smart irrigation, and planting with minimal disruption."
            },
            {
              title: "Nurture",
              description: "Scheduled visits keep lawns, terraces, and living walls thriving through monsoon and summer."
            }
          ]}
        />
      </div>

      <div id="about" data-webild-section="AboutTwoVoiceStatement" data-webild-section-id="AboutTwoVoiceStatement-1" data-section="about">
        <AboutTwoVoiceStatement
          monogram="SL"
          label="The studio"
          text="Patience is our first material — every garden begins with a year of observation."
          serifWords={[
            "Patience",
            "material",
            "observation"
          ]}
        />
      </div>

      <div id="team" data-webild-section="TeamAtelierCards" data-webild-section-id="TeamAtelierCards-1" data-section="team">
        <TeamAtelierCards
          eyebrow="The atelier"
          heavyTitle="People who tend"
          serifTitle="the work."
          description="Our founders and plant stylists guide every commission from first soil survey through years of stewardship."
          items={[
            {
              name: "Clifford Prasad",
              role: "Founder",
              imageSrc: "/images/team-clifford.png",
              imageAlt: "Clifford Prasad — Founder of Seasons Landscapers"
            },
            {
              name: "Sharon Prasad",
              role: "Plant Stylist",
              imageSrc: "/images/team-sharon.png",
              imageAlt: "Sharon Prasad — Plant Stylist at Seasons Landscapers"
            },
            {
              name: "Kevin Prasad",
              role: "Founder",
              imageSrc: "/images/team-kevin.jpg",
              imageAlt: "Kevin Prasad — Founder of Seasons Landscapers"
            }
          ]}
        />
      </div>

      <div id="contact-visit-slab" data-webild-section="ContactVisitSlab" data-webild-section-id="ContactVisitSlab-1" data-section="contact-visit-slab">
        <ContactVisitSlab
          title="Tell us about"
          serifTitle="your land."
          description="We accept a small number of new commissions each season. Share a few details and a partner will reach out within 48 hours."
          openTitle="Mysuru studio hours"
          findLabel="Find us"
          callLabel="Direct"
          writeLabel="Inquiries"
          imageAlt="Seasons Landscapers garden studio"
          nameLabel="Your name"
          emailLabel="Email address"
          dayLabel="Preferred day"
          timeLabel="Preferred time"
          messageLabel="Location & project scope"
          submitText="Request consultation"
          sentText="Inquiry sent, we'll be in touch soon"
          sendingText="Sending request..."
          errorText="Could not send, please try again"
          imageSrc="/images/studio-about.jpg"
          address="5929, Opp. Pushkarni School, Vijaynagar 2nd Stage, Mysuru, Karnataka 570017"
          phone="+91 821-7777927"
          email="seasonslandscapersinfo@gmail.com"
          hours={[
            {
              day: "Mon–Sun",
              hours: "8:00 AM – 9:00 PM"
            }
          ]}
          askTime
        />
      </div>
    </>
  );
}

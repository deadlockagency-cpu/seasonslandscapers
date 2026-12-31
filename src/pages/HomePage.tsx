import HeroLawnMower from "@/components/sections/hero/HeroLawnMower";
import MetricsSignatureCount from "@/components/sections/metrics/MetricsSignatureCount";
import StickyServiceWipes from "@/components/sections/features/StickyServiceWipes";
import ProjectsExpandingPanels from "@/components/sections/gallery/ProjectsExpandingPanels";
import ProcessTwoVoiceSteps from "@/components/sections/features/ProcessTwoVoiceSteps";
import AboutTwoVoiceStatement from "@/components/sections/about/AboutTwoVoiceStatement";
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
          eyebrow="Garden studio, Mysuru & Bengaluru"
          title="Seasons Landscapers"
          serifTitle="Living architecture, every season"
          primaryButton={{
            text: "Schedule consultation",
            href: "#contact-visit-slab"
          }}
          secondaryButton={{
            text: "Explore services",
            href: "#services"
          }}
          tagline="For others, a garden is an afterthought · For us, it is living architecture"
          ariaLabel="Seasons Landscapers introduction"
          desktopLanes={6}
          mobileLanes={4}
          scrollLengthVh={300}
          scrollHint="Scroll to mow"
        />
      </div>

      <div id="metrics-signature-count" data-webild-section="MetricsSignatureCount" data-webild-section-id="MetricsSignatureCount-1" data-section="metrics-signature-count">
        <MetricsSignatureCount
          title="Observe, nurture,"
          serifTitle="thrive."
          description="Three pillars guide every garden we design, install, and maintain across southern Karnataka."
          items={[
            {
              value: 5,
              label: "Years of craft since 2021"
            },
            {
              value: 1,
              label: "Dasara Garden Competition 2024 Winner"
            },
            {
              value: 2,
              label: "Cities served: Mysuru & Bengaluru"
            }
          ]}
        />
      </div>

      <div id="services" data-webild-section="StickyServiceWipes" data-webild-section-id="StickyServiceWipes-1" data-section="services" data-scene>
        <StickyServiceWipes
          ariaLabel="Landscape designs and care plans"
          items={[
            {
              eyebrow: "Landscape design",
              serif: "Lush",
              title: "Softscape",
              description: "Grading, Mexican carpet grass, border planting, and smart automated sprinklers.",
              imageSrc: "https://img.b2bpic.net/free-photo/workers-monitor-growth-development-succulents-green-house_158595-7072.jpg?_wi=1",
              imageAlt: "Workers monitor the growth and development of succulents at green house",
              primaryButton: {
                text: "Book a site visit",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Landscape design",
              serif: "Calm",
              title: "Terraces",
              description: "Lightweight FRP planters, architectural foliage, river pebbles, and built-in seating.",
              imageSrc: "https://img.b2bpic.net/free-photo/woman-holding-potted-plants-greenhouse_23-2147918492.jpg?_wi=1",
              imageAlt: "Woman holding potted plants in greenhouse",
              primaryButton: {
                text: "Book a site visit",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Landscape design",
              serif: "Living",
              title: "Walls",
              description: "Rust-proof MS frames, dense air-purifying plants, soilless mix, and drip irrigation.",
              imageSrc: "https://img.b2bpic.net/free-photo/healthy-lifestyle-sustained-home_23-2149362443.jpg?_wi=1",
              imageAlt: "Healthy lifestyle sustained at home",
              primaryButton: {
                text: "Book a site visit",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Landscape design",
              serif: "Custom",
              title: "Hardscape",
              description: "Stone pathways, custom planters, waterfalls, indoor plant styling, and dusk lighting.",
              imageSrc: "https://img.b2bpic.net/free-photo/person-transplanting-plants-new-pots_23-2149384673.jpg?_wi=1",
              imageAlt: "Person transplanting plants in new pots",
              primaryButton: {
                text: "Book a site visit",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Care plan",
              title: "Balcony & Potted",
              price: "From ₹2,500/mo",
              period: "Weekly care",
              description: "Weekly visits covering up to 25 pots.",
              points: [
                "Weekly nutrition care",
                "Organic pest care",
                "Pruning and pot cleaning",
                "Plant replacement guarantee"
              ],
              imageSrc: "https://img.b2bpic.net/free-photo/vibrant-zinnia-flowers-terracotta-pot-balcony_23-2152013863.jpg?_wi=1",
              imageAlt: "lush potted plants on sunlit balcony",
              primaryButton: {
                text: "Start care plan",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Care plan",
              badge: "Most chosen",
              title: "Villa & Lawn",
              price: "From ₹6,500/mo",
              period: "Weekly team care",
              description: "Weekly 2-person team for full home gardens.",
              points: [
                "Mowing and pruning",
                "Soil aeration",
                "Green waste removal",
                "Plant replacement guarantee"
              ],
              imageSrc: "https://img.b2bpic.net/free-photo/beautiful-shot-public-park-toowoomba-queensland-australia_181624-15191.jpg?_wi=1",
              imageAlt: "manicured lawn with stone garden path",
              primaryButton: {
                text: "Start care plan",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Care plan",
              title: "Vertical Garden",
              price: "₹30–₹50/sq.ft/mo",
              period: "Scheduled care",
              description: "Scheduled audits for living walls and bio-walls.",
              points: [
                "Drip line audits",
                "Timer calibration",
                "Pruning and gap-fills",
                "Plant replacement guarantee"
              ],
              imageSrc: "https://img.b2bpic.net/free-photo/hedge-texture_23-2147625853.jpg?_wi=1",
              imageAlt: "indoor vertical plant wall with foliage",
              primaryButton: {
                text: "Start care plan",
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
              eyebrow: "Landscape design",
              serif: "Lush",
              title: "Softscape",
              description: "Grading, Mexican carpet grass, border planting, and smart automated sprinklers.",
              imageSrc: "https://img.b2bpic.net/free-photo/workers-monitor-growth-development-succulents-green-house_158595-7072.jpg?_wi=2",
              imageAlt: "Workers monitor the growth and development of succulents at green house",
              link: {
                text: "Book a site visit",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Landscape design",
              serif: "Calm",
              title: "Terraces",
              description: "Lightweight FRP planters, architectural foliage, river pebbles, and built-in seating.",
              imageSrc: "https://img.b2bpic.net/free-photo/woman-holding-potted-plants-greenhouse_23-2147918492.jpg?_wi=2",
              imageAlt: "Woman holding potted plants in greenhouse",
              link: {
                text: "Book a site visit",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Landscape design",
              serif: "Living",
              title: "Walls",
              description: "Rust-proof MS frames, dense air-purifying plants, soilless mix, and drip irrigation.",
              imageSrc: "https://img.b2bpic.net/free-photo/healthy-lifestyle-sustained-home_23-2149362443.jpg?_wi=2",
              imageAlt: "Healthy lifestyle sustained at home",
              link: {
                text: "Book a site visit",
                href: "#contact-visit-slab"
              }
            },
            {
              eyebrow: "Landscape design",
              serif: "Custom",
              title: "Hardscape",
              description: "Stone pathways, custom planters, waterfalls, indoor plant styling, and dusk lighting.",
              imageSrc: "https://img.b2bpic.net/free-photo/person-transplanting-plants-new-pots_23-2149384673.jpg?_wi=2",
              imageAlt: "Person transplanting plants in new pots",
              link: {
                text: "Book a site visit",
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
          label="Where we began"
          text="Rooted in a mother's terrace, we unite patient horticulture with smart irrigation."
          serifWords={[
            "terrace",
            "horticulture",
            "irrigation"
          ]}
        />
      </div>

      <div id="contact-visit-slab" data-webild-section="ContactVisitSlab" data-webild-section-id="ContactVisitSlab-1" data-section="contact-visit-slab">
        <ContactVisitSlab
          title="Book a"
          serifTitle="site visit"
          openTitle="Mysuru studio hours"
          findLabel="Find us"
          callLabel="Call"
          writeLabel="Email us"
          imageAlt="Flowers"
          nameLabel="Your name"
          emailLabel="Email address"
          dayLabel="Preferred day"
          timeLabel="Preferred time"
          messageLabel="Location & space details"
          submitText="Request site visit"
          sentText="Request sent, we'll confirm"
          sendingText="Sending request..."
          errorText="Could not send, please try again"
          imageSrc="https://img.b2bpic.net/free-photo/flowers_23-2148013381.jpg"
          address="5929, Opp. Pushkarni School, Vijaynagar 2nd Stage, Mysuru, Karnataka 570017"
          phone=""
          email=""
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

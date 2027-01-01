/**
 * The facts about Alok that machines read, in one place: the JSON-LD on every
 * page, /llms.txt, /llms-full.txt, /ai.txt and the Markdown pages all use these.
 * tests/profile.test.ts fails if they drift from the résumé page.
 */
export const SITE = "https://designedbyalok.com";

export const profile = {
  name: "Alok Kumar",
  handle: "designedbyalok",
  jobTitle: "Product Designer",
  email: "designedbyalok@gmail.com",
  location: { city: "Pune", region: "Maharashtra", country: "India", countryCode: "IN" },
  employer: { name: "Fold Health", url: "https://fold.health", since: "June 2023" },
  /** One sentence, for anywhere a short answer to "who is Alok Kumar?" is needed. */
  short:
    "Alok Kumar is a product designer in Pune, India, who designs AI workflows, clinical care tools and design systems at Fold Health.",
  /** The full answer. Third person, so it can be quoted as it is. */
  bio: [
    "Alok Kumar is a product designer based in Pune, India. He has worked at Fold Health, a healthcare software company, since June 2023, where he designs clinical workflows, a visual builder for AI voice agents, a no-code rule builder and the design system behind them.",
    "Before that he was the founding designer at Banyan Cloud, an enterprise cloud security company, where he designed the first version of its product suite and built and open-sourced the Roots Design System for Figma and React.",
    "He has a degree in Computer Science from Anna University, Chennai, and prototypes in code. He also designs and builds his own products, including Plastic, WritrPro, JobStax, Mantel, Guesswork and Quizdash.",
  ],
  /** Alok Kumar is a common name, so say which one this is. */
  disambiguation:
    "Alok Kumar is a common name. This site is about the product designer who uses the handle designedbyalok and works at Fold Health. Profiles not listed here may belong to someone else.",
  /** Roles that are on the résumé but have no page of their own. */
  earlierRoles: [
    {
      company: "Doortask",
      role: "UI/UX Designer",
      period: "Jun 2018 – Jan 2020",
      location: "Bengaluru",
      summary:
        "Led the redesign of the mobile app and website, from research to high-fidelity mockups. Started as a design intern and designed the company's first website.",
    },
  ],
  education: [
    { degree: "B.E. in Computer Science", school: "Anna University, Chennai", period: "2016 – 2020" },
  ],
  knowsAbout: [
    "Product Design",
    "UX Design",
    "UI Design",
    "Design Systems",
    "Interaction Design",
    "AI Workflow Design",
    "Healthcare Technology",
    "Design Prototyping in Code",
  ],
  skills: {
    "Design & Research": ["Design Research", "Wireframing", "UI/UX Design", "Interaction Design", "Rapid Prototyping", "Design Systems"],
    Software: ["Figma", "Sketch", "Adobe XD", "InVision", "Framer", "Photoshop", "Illustrator", "InDesign", "After Effects", "Final Cut Pro", "Cinema4D"],
    Programming: ["HTML", "CSS", "JavaScript", "Node.js", "Python", "MySQL", "Git", "C++", "Java"],
  } as Record<string, string[]>,
  links: {
    LinkedIn: "https://www.linkedin.com/in/designedbyalok/",
    GitHub: "https://github.com/designedbyalok",
    "X (Twitter)": "https://x.com/designedbyalok",
    Dribbble: "https://dribbble.com/designedbyalok",
    Instagram: "https://www.instagram.com/designedbyalok",
  } as Record<string, string>,
};

export const PERSON_ID = `${SITE}/#alok`;

/** schema.org Person. The same on every page, so search and AI tools build one picture of Alok. */
export const personSchema = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: profile.name,
  alternateName: profile.handle,
  url: SITE,
  jobTitle: profile.jobTitle,
  description: profile.short,
  disambiguatingDescription: profile.disambiguation,
  image: `${SITE}/portrait-sketch.png`,
  email: `mailto:${profile.email}`,
  worksFor: { "@type": "Organization", name: profile.employer.name, url: profile.employer.url },
  hasOccupation: {
    "@type": "Occupation",
    name: profile.jobTitle,
    skills: profile.skills["Design & Research"].join(", "),
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Anna University",
    address: { "@type": "PostalAddress", addressLocality: "Chennai", addressCountry: "IN" },
  },
  homeLocation: {
    "@type": "Place",
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location.city,
      addressRegion: profile.location.region,
      addressCountry: profile.location.countryCode,
    },
  },
  knowsAbout: profile.knowsAbout,
  sameAs: Object.values(profile.links),
};

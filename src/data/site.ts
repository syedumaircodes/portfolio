/**
 * Single source of truth for everything rendered on the page.
 * Placeholder copy lives here — edit this file, not the components.
 */
import type { ImageMetadata } from "astro"
import spiritLibraryCover from "@/assets/projects/library.webp"
import PaymentCover from "@/assets/projects/payments.webp"
export type IconName =
  | "arrow-up-right"
  | "arrow-down"
  | "arrow-right"
  | "github"
  | "linkedin"
  | "twitter"
  | "bookmark"
  | "file"
  | "mail"

export type Social = {
  label: string
  href: string
  icon: IconName
  /** Suggested filename for links that should download instead of navigate. */
  download?: string
}

export type Project = {
  /** Stable slug, used as the key for a project's cover image. */
  id: string
  title: string
  category: string
  /** Short month label, e.g. "Feb". */
  month: string
  year: string
  description: string
  technologies: string[]
  /** Source repository URL. Optional — omit when the repo is private or not yet public. */
  github?: string
  /** Live/deployed URL. Optional — omit when there is nothing to link to. */
  live?: string
  /**
   * Optional cover image. Either an imported asset (e.g. `import cover from
   * "@/assets/projects/x.webp"`) or a plain URL (e.g. "/projects/x.webp").
   * Falls back to the project title.
   */
  cover?: ImageMetadata | string
  /** Where the cover's focal point sits. Defaults to center. */
  coverPosition?: "top" | "center"
  /** Describes the cover image. The project title is already adjacent, so don't repeat it. */
  coverAlt?: string
}

export type Capability = {
  /** Short discipline name. */
  label: string
  /** The tools that back it up. */
  detail: string
}

export type Site = {
  name: string
  role: string
  /**
   * Rendered as-is, split on "\n" into headline lines. Asterisks mark
   * emphasis for the markdown output and are stripped from the hero.
   */
  headline: string
  intro: string
  /** Second hero paragraph, set below `intro`. */
  introSecondary: string
  email: string
  /** Disciplines listed in the hero's index. */
  capabilities: Capability[]
  socials: Social[]
  projects: Project[]
  /** Everything below feeds <head>, JSON-LD and llms.txt. Edit here, not the layout. */
  seo: Seo
}

export type Seo = {
  /** Canonical origin. Keep in sync with `site` in astro.config.mjs. */
  url: string
  /** Handle used consistently across GitHub, LinkedIn and X. */
  handle: string
  /** Used for the @handle twitter:site / twitter:creator tags. */
  twitter: string
  /** Longer, keyword-bearing <title> for the home page. */
  title: string
  /** 150–160 char meta description. */
  description: string
  /** Plain-text positioning statement reused in OG/Twitter and JSON-LD. */
  summary: string
  /**
   * Clear product terms paired with the brand. Feeds the meta keywords tag and
   * WebSite JSON-LD `keywords`; every entry also appears in visible page copy.
   */
  keywords: string[]
  /** Main service types, used as Service JSON-LD `serviceType`. */
  serviceTypes: string[]
  location: {
    city: string
    region: string
    country: string
    countryCode: string
    /** IANA time zone id, e.g. "Asia/Karachi". */
    timeZone: string
  }
  currentRole: {
    /** Kept out of public copy. Populated only if you want it named anywhere. */
    employer: string
    title: string
    startDate: string
  }
  education: {
    institution: string
    degree: string
    startDate: string
    endDate: string
  }
  /** Feeds `knowsAbout` in JSON-LD and the tech-stack list in llms.txt. */
  skills: string[]
  certifications: string[]
  /** Explicit social profile URLs for schema.org `sameAs`. */
  sameAs: string[]
  /** Absolute or root-relative social preview image (1200x600). */
  ogImage: string
  ogImageAlt: string
}

export const site: Site = {
  name: "Syed Umair Ali",
  role: "AI-Native Engineer",
  headline: "I turn ideas into *software*\nthat works in the real world.",
  intro:
    "I'm Syed Umair Ali, an AI-Native Engineer in Karachi. In the past year I've shipped 9 projects for 5 clients, and I work wherever the problem is, whether that's data models, APIs, interfaces, or the deploy that finally ships it.",
  introSecondary:
    "Most of my work starts with a messy problem and a short deadline. I map the data flow, build the smallest version that proves the idea, then harden it for real users — with tests, observability, and a deploy that doesn't wake me up at night.",
  email: "syedumairali.617@gmail.com",
  capabilities: [
    {
      label: "Backend & APIs",
      detail: "Python · FastAPI · Node.js · Nest.js · Go",
    },
    {
      label: "Interface systems",
      detail: "TypeScript · React · Next.js · Astro · TailwindCSS",
    },
    {
      label: "Infrastructure",
      detail: "Cloud · Docker · CI/CD · Databases · Redis",
    },
    {
      label: "Creative front-end",
      detail: "GSAP · Three.js · Framer Motion",
    },
    {
      label: "Applied AI",
      detail: "LLM API integration · Data pipelines",
    },
  ],

  socials: [
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/syedumaircodes",
      icon: "linkedin",
    },
    {
      label: "GitHub",
      href: "https://github.com/syedumaircodes",
      icon: "github",
    },
    {
      label: "Twitter",
      href: "https://twitter.com/syedumaircodes",
      icon: "twitter",
    },
    {
      label: "Substack",
      href: "https://substack.com/@syedumaircodes",
      icon: "bookmark",
    },

    {
      label: "Résumé",
      href: "/resume.pdf",
      icon: "file",
      download: "SyedUmairAli_Resume.pdf",
    },
  ],

  projects: [
    {
      id: "spirit-library-web-app",
      title: "Spirit Library",
      category: "Living notebook",
      month: "Oct",
      year: "2026",
      description:
        "A website where I keep everything I'm learning, organized by subject and source. I write each note as a plain text file, and the site builds itself from those files.",
      technologies: ["Astro", "MDX", "React", "TailwindCSS"],
      github: "https://github.com/syedumaircodes/commonplace",
      live: "https://spiritlibrary.vercel.app",
      cover: spiritLibraryCover,
      coverPosition: "top",
      coverAlt:
        "Black-and-white photograph of three fluted marble columns against dense trees",
    },
    {
      id: "payment-processing-platform",
      title: "Payment Processing Platform",
      category: "Payments backend",
      month: "Nov",
      year: "2026",
      description:
        "A payments system that keeps track of balances and moves money in and out of wallets. Every cent stays accounted for and a customer is charged once. A transfer either completes fully or doesn't move money.",
      technologies: ["Go", "Redis", "NATS", "PostgreSQL"],
      github: "https://github.com/syedumaircodes/payment-processing-platform",
      cover: PaymentCover,
      coverAlt:
        "Black-and-white photograph of a steel vault door and its locking wheel",
    },
  ],

  seo: {
    url: "https://syedumaircodes.com",
    handle: "syedumaircodes",
    twitter: "@syedumaircodes",
    title: "Syed Umair Ali — AI-Native Engineer & Product Builder in Karachi",
    description:
      "AI-Native Engineer in Karachi, Pakistan. Syed Umair Ali builds SaaS products end to end with FastAPI, Next.js, GCP and payments-grade microservices.",
    summary:
      "AI-Native Engineer and product builder based in Karachi, Pakistan. I specialise in end-to-end execution as an AI-Native Engineer — from data to deployment — shipping real products, including a production-grade payments backend of ~5 microservices, and iterating rapidly. Pragmatic problem-solving over perfect code.",
    keywords: [
      "Syed Umair Ali",
      "AI-Native Engineer",
      "FastAPI",
      "Node.js",
      "TypeScript",
      "Next.js",
      "React",
      "PostgreSQL",
      "Redis",
    ],
    serviceTypes: ["AI-Native Engineer"],
    location: {
      city: "Karachi",
      region: "Sindh",
      country: "Pakistan",
      countryCode: "PK",
      timeZone: "Asia/Karachi",
    },
    currentRole: {
      employer: "",
      title: "Software Engineer",
      startDate: "2025-07",
    },
    education: {
      institution: "Virtual University of Pakistan",
      degree: "BS Computer Science",
      startDate: "2021",
      endDate: "2025",
    },
    skills: [
      "AI-Native Engineer",
      "FastAPI",
      "Node.js",
      "Nest.js",
      "REST APIs",
      "Microservices",
      "Event-driven architecture",
      "NATS Jetstream",
      "Observability",
      "Grafana",
      "Kubernetes",
      "TypeScript",
      "JavaScript",
      "React",
      "Next.js",
      "Astro.js",
      "MDX",
      "TailwindCSS",
      "GSAP",
      "Three.js",
      "Framer Motion",
      "PostgreSQL",
      "MySQL",
      "MongoDB",
      "Redis",
      "Google Cloud Platform",
      "Docker",
      "CI/CD",
      "Vercel",
      "Netlify",
      "Edge computing",
      "Data pipelines",
      "Payment systems",
      "LLM API integration",
      "Agile",
    ],
    certifications: [
      "Google Cloud Associate Cloud Engineer",
      "Oracle Cloud Foundations Associate",
    ],
    sameAs: [
      "https://github.com/syedumaircodes",
      "https://www.linkedin.com/in/syedumaircodes",
      "https://twitter.com/syedumaircodes",
      "https://substack.com/@syedumaircodes",
    ],
    ogImage: "/og-image.png",
    ogImageAlt:
      "Syed Umair Ali — AI-Native Engineer and product builder based in Karachi, Pakistan",
  },
}

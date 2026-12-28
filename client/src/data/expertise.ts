export type ExpertiseKey =
  | "cp"
  | "webdev"
  | "aiml"
  | "video"
  | "graphics"
  | "esports";

export interface ExpertiseMediaAsset {
  /** Local path under client/public/ so assets load reliably and stay easy to swap. */
  src: string;
  alt: string;
  /** CSS object-position value for responsive focal cropping. */
  objectPosition: string;
  /** Temporary stock source metadata (replace or clear when using Cyber Hub photography). */
  source: {
    photographer: string;
    platform: string;
    license: string;
    originalUrl: string;
  };
}

export interface ExpertiseItem {
  key: ExpertiseKey;
  title: string;
  subtitle: string;
  description: string;
  href: string;
  ctaLabel: string;
  media: ExpertiseMediaAsset;
}

/**
 * Central configuration for the homepage expertise showcase.
 * To replace temporary stock photos with official SCPSC Cyber Hub photography,
 * drop new images into `client/public/expertise/` and update the `src`, `alt`,
 * `objectPosition`, and `source` fields below.
 */
export const EXPERTISE_ITEMS: Record<ExpertiseKey, ExpertiseItem> = {
  cp: {
    key: "cp",
    title: "Competitive Programming",
    subtitle: "Algorithms · Data Structures · Contests",
    description:
      "Sharpen algorithmic thinking, data structures, and problem-solving speed for programming contests.",
    href: "/projects",
    ctaLabel: "Explore work & concepts",
    media: {
      src: "/expertise/competitive-programming.jpg",
      alt: "Close-up of a dark laptop workstation displaying structured source code",
      objectPosition: "center center",
      source: {
        photographer: "Arnold Francisca",
        platform: "Unsplash",
        license: "Unsplash License",
        originalUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c",
      },
    },
  },
  webdev: {
    key: "webdev",
    title: "Web Development",
    subtitle: "Frontend · Full-Stack Engineering",
    description:
      "Design and engineer fast, accessible websites and practical full-stack applications.",
    href: "/projects",
    ctaLabel: "View web projects",
    media: {
      src: "/expertise/web-development.jpg",
      alt: "Developer writing modern web interface code on a laptop beside natural window light",
      objectPosition: "center 40%",
      source: {
        photographer: "Unsplash Contributor",
        platform: "Unsplash",
        license: "Unsplash License",
        originalUrl: "https://images.unsplash.com/photo-1618477388954-7852f32655ec",
      },
    },
  },
  aiml: {
    key: "aiml",
    title: "AI / Machine Learning",
    subtitle: "Models · Computer Vision · Data",
    description:
      "Explore modern machine learning workflows, computer vision, and intelligent software systems.",
    href: "/projects#future-ideas",
    ctaLabel: "Browse concept bank",
    media: {
      src: "/expertise/ai-ml.jpg",
      alt: "Macro photograph of a dark circuit board and compute processor hardware",
      objectPosition: "center center",
      source: {
        photographer: "Alexandre Debiève",
        platform: "Unsplash",
        license: "Unsplash License",
        originalUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475",
      },
    },
  },
  video: {
    key: "video",
    title: "Video Editing",
    subtitle: "Pacing · Sound · Post-Production",
    description:
      "Shape clear visual stories through pacing, sound design, and structured post-production editing.",
    href: "/join",
    ctaLabel: "Apply to join",
    media: {
      src: "/expertise/video-editing.jpg",
      alt: "Professional video editing timeline showing layered footage clips and audio tracks",
      objectPosition: "center center",
      source: {
        photographer: "Unsplash Contributor",
        platform: "Unsplash",
        license: "Unsplash License",
        originalUrl: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d",
      },
    },
  },
  graphics: {
    key: "graphics",
    title: "Graphics Designing",
    subtitle: "Identity · Print · Typography",
    description:
      "Craft thoughtful visual identities, event posters, typography systems, and digital artwork.",
    href: "/join",
    ctaLabel: "Apply to join",
    media: {
      src: "/expertise/graphics-design.jpg",
      alt: "Graphic design studio desk with color theory swatches, digital tablet, and stylus",
      objectPosition: "center center",
      source: {
        photographer: "Balázs Kétyi",
        platform: "Unsplash",
        license: "Unsplash License",
        originalUrl: "https://images.unsplash.com/photo-1561070791-2526d30994b5",
      },
    },
  },
  esports: {
    key: "esports",
    title: "Esports",
    subtitle: "Competitive Teams · Inter-School Tournaments",
    description:
      "Build competitive teams, develop gaming skills and represent SCPSC Cyber Hub at inter-school festivals and tournaments.",
    href: "/events",
    ctaLabel: "View events & archive",
    media: {
      src: "/expertise/esports.jpg",
      alt: "Competitive esports player with headset focused at a tournament stage workstation",
      objectPosition: "center 35%",
      source: {
        photographer: "Florian Olivo",
        platform: "Unsplash",
        license: "Unsplash License",
        originalUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e",
      },
    },
  },
};

export const EXPERTISE_LIST: ExpertiseItem[] = [
  EXPERTISE_ITEMS.cp,
  EXPERTISE_ITEMS.webdev,
  EXPERTISE_ITEMS.aiml,
  EXPERTISE_ITEMS.video,
  EXPERTISE_ITEMS.graphics,
  EXPERTISE_ITEMS.esports,
];

export type Project = {
  slug: string;
  title: string;
  category: string;
  year: string;
  image: string;
  alt: string;
  brief: string;
  role: string;
  process: string;
  outcome: string;
};

export type Portfolio = {
  name: string;
  headline: string;
  accent: string;
  intro: string;
  availability: string;
  bio: string;
  disciplines: string;
  aboutImage: string;
  aboutAlt: string;
  email: string;
  credit: string;
  creditBy: string;
  projects: Project[];
};

export const seed: Portfolio = {
  name: "Hana Studio",
  headline: "Still in",
  accent: "Motion.",
  intro:
    "An independent creative studio exploring identity, form, and feeling through photography and art direction.",
  availability: "Available for commissions",
  bio: "I’m Hana, a photographer and art director drawn to quiet gestures, sculptural silhouettes, and the character of natural light. I work with independent labels and publications to turn an idea into a considered series of images.",
  disciplines: "Photography, Art direction, Visual identity, Editorial",
  aboutImage: "/images/studio.webp",
  aboutAlt: "A photographer reviewing prints beside the studio window",
  email: "hello@example.com",
  credit: "",
  creditBy: "",
  projects: [
    {
      slug: "figure-study",
      title: "Figure Study",
      category: "Fashion editorial",
      year: "2026",
      image: "/images/figure-study.webp",
      alt: "Monochrome portrait with a sculptural black coat and upturned collar",
      brief:
        "Build a fashion story around the silhouette of a single coat. Let the cut carry the frame.",
      role: "Art direction, photography, and edit",
      process:
        "A quiet backdrop and a single sidelight isolate the line of the collar. Small changes in the sitter’s posture shift the balance between garment and figure.",
      outcome:
        "A monochrome cover study with a clear focal point and a tonal treatment that holds across print and screen.",
    },
    {
      slug: "red-shift",
      title: "Red Shift",
      category: "Still life",
      year: "2026",
      image: "/images/red-shift.webp",
      alt: "A glossy red anthurium casting a dark shadow on vermilion paper",
      brief:
        "Make one botanical specimen feel unfamiliar using a single colour.",
      role: "Concept, set styling, and photography",
      process:
        "Red paper brings the flower and background into the same colour family. A low, hard light draws out its waxy surface and extends the stem into a second shape.",
      outcome:
        "A graphic still life with enough tonal separation to hold its shape even at thumbnail scale.",
    },
    {
      slug: "quiet-geometry",
      title: "Quiet Geometry",
      category: "Architecture",
      year: "2025",
      image: "/images/quiet-geometry.webp",
      alt: "Sunlight falling across angular concrete walls and stairs",
      brief:
        "Describe a building through the way light moves through a single stairwell.",
      role: "Photography and print direction",
      process:
        "A tight crop removes the horizon. The steps establish a rhythm while the brightest concrete plane gives the eye a place to settle.",
      outcome:
        "An architectural print study that makes scale and circulation legible through shadow.",
    },
    {
      slug: "soft-structure",
      title: "Soft Structure",
      category: "Art direction",
      year: "2025",
      image: "/images/soft-structure.webp",
      alt: "Pale pleated fabric draped over a dark studio plinth",
      brief:
        "Give an unstructured textile a sculptural presence while keeping its weight and texture visible.",
      role: "Art direction, set design, and photography",
      process:
        "A dark plinth lifts the cloth into the light. The drape follows gravity, allowing the repeating pleats to define the composition.",
      outcome:
        "A material study that communicates softness and construction in one image.",
    },
  ],
};
export type Snapshot = { revision: string; content: Portfolio };

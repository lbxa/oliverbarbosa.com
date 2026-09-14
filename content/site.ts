/** Shared portfolio identity, copy, and contact details for UI and metadata. */
export const SITE_URL = "https://oliverbarbosa.com";

export const site = {
  name: "Oliver Chu Barbosa",
  shortName: "Oliver Barbosa",
  tagline: "Civil Engineering Portfolio",
  description:
    "Portfolio for Oliver Chu Barbosa, an undergraduate civil engineering student at UNSW.",
  summary:
    "Oliver Chu Barbosa is an undergraduate civil engineering student at UNSW in Sydney, Australia. His selected work covers contaminated land remediation, pedestrian bridge design, structural and geotechnical analysis, Revit documentation, and a morphing airfoil.",
  location: "Sydney, Australia",
  contact: {
    email: "Oliver.Chu.Barbosa@gmail.com",
    phone: "0401 292 798",
    phoneHref: "tel:+61401292798",
    linkedin: "https://www.linkedin.com/in/chubarbosao",
  },
  capabilities: [
    "Remediation option screening",
    "Structural calculations",
    "Revit documentation",
    "Fusion 360 and Space Gass",
    "AS:4100, AS:3600 and AS:1684",
    "Technical reporting",
  ],
  keywords: [
    "Oliver Chu Barbosa",
    "civil engineering portfolio",
    "UNSW undergraduate civil engineer",
    "geotechnical and structural design",
    "Revit documentation",
    "morphing airfoil",
  ],
  previewImage: {
    src: "/assets/portfolio-collage.jpg",
    alt: "Collage of Oliver Chu Barbosa portfolio project images",
    width: 1400,
    height: 1050,
  },
  themeColor: "#2557b8",
  backgroundColor: "#cfe4f6",
  welcome: {
    title: "Read Me",
    heading: "Practical design. Modelling. Analysis.",
    paragraphs: [
      "I'm Oliver Chu Barbosa, an undergraduate civil engineering student at UNSW. Clarity doesn't come from the thinking, it comes from doing.",
      "Open a project folder to explore the drawings, models, and results. Drag and resize windows to compare projects, or tap a folder on your phone.",
    ],
  },
  about: {
    title: "About & Contact",
    paragraphs: [
      "Undergraduate Civil Engineering Student at UNSW, based in Sydney, Australia.",
      "My portfolio covers environmental and civil design, architectural modelling and documentation, and mechanical design and prototyping.",
      "Available for undergraduate engineering opportunities.",
    ],
  },
} as const;

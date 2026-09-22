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
    src: "/assets/oliver-chu-barbosa.jpg",
    alt: "Portrait of Oliver Chu Barbosa in a suit",
    width: 937,
    height: 1535,
  },
  themeColor: "#2557b8",
  backgroundColor: "#cfe4f6",
  welcome: {
    title: "Read Me",
    heading: "Practical design. Modelling. Analysis.",
    emphasis: "Clarity doesn't come from thinking, it comes from doing",
    paragraphs: [
      "Hey, my name is Oliver Chu Barbosa, but you can call me Oli. I am currently an undergraduate at UNSW studying civil engineering. Civil engineering has taught me a lot, ranging from structural design to working as part of a team. However, I am aware that there is always something to learn and that humility is always the way. Uni teaches you a lot, but it will only teach you so much.",
      "I learnt many important things outside of uni, whether that's from pursuing jobs, hobbies, or projects. An important lesson I learnt outside of uni was: Clarity doesn't come from thinking, it comes from doing. To me, that applies to any aspect of life. If that resonates with you, check out my projects as they resemble the principles that I hold.",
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

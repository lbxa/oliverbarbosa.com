import { projects } from "@/content/projects";
import { site, SITE_URL } from "@/content/site";

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export function JsonLd() {
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: site.name,
        url: SITE_URL,
        description: site.summary,
        email: site.contact.email,
        sameAs: [site.contact.linkedin],
        knowsAbout: site.capabilities,
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: site.name,
        description: site.description,
        inLanguage: "en-AU",
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profile`,
        url: SITE_URL,
        name: `${site.name} — ${site.tagline}`,
        description: site.description,
        inLanguage: "en-AU",
        mainEntity: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        hasPart: projects.map((project) => ({ "@id": `${SITE_URL}/#project-${project.id}` })),
      },
      ...projects.map((project) => ({
        "@type": "CreativeWork",
        "@id": `${SITE_URL}/#project-${project.id}`,
        name: project.title,
        abstract: project.tagline,
        description: project.sections.flatMap((section) => section.items).join(" "),
        image: project.images.map((image) => `${SITE_URL}${image.src}`),
        creator: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
      })),
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(graph).replace(/</g, "\\u003c"),
      }}
    />
  );
}

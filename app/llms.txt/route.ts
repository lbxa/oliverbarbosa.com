import { projects } from "@/content/projects";
import { site, SITE_URL } from "@/content/site";

export const dynamic = "force-static";

export function GET() {
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    site.summary,
    "",
    "## Capabilities",
    "",
    ...site.capabilities.map((capability) => `- ${capability}`),
    "",
    "## Contact",
    "",
    `- Portfolio: ${SITE_URL}`,
    `- Location: ${site.location}`,
    `- Email: ${site.contact.email}`,
    `- Phone: ${site.contact.phone}`,
    `- LinkedIn: ${site.contact.linkedin}`,
    "",
    "## Selected Work",
  ];

  for (const project of projects) {
    lines.push("", `### ${project.title}`, "", project.tagline);
    for (const section of project.sections) {
      lines.push("", `#### ${section.title}`, "", ...section.items.map((item) => `- ${item}`));
    }
  }

  lines.push(
    "",
    "## About this site",
    "",
    "The portfolio is a static Next.js website with an interactive React desktop adapted from Lattice. Project folders open windows on the homepage; they are not separate routes.",
    "",
  );

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

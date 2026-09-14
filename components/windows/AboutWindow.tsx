import { MarkGlyph } from "@/components/chrome/glyphs";
import { RetroLink } from "@/components/chrome/RetroButton";
import { site } from "@/content/site";

export function AboutWindow() {
  return (
    <div className="flex flex-col gap-4 p-4 font-sans text-sm leading-relaxed">
      <header className="flex items-center gap-3 border-b border-outline/20 pb-2">
        <MarkGlyph className="size-8 shrink-0" />
        <h2 className="font-pixel text-xl">{site.name}</h2>
      </header>
      {site.about.paragraphs.map((p) => <p key={p}>{p}</p>)}
      <section>
        <h3 className="mb-2 font-pixel text-lg">Capabilities</h3>
        <ul className="list-disc space-y-1 pl-5">
          {site.capabilities.map((capability) => <li key={capability}>{capability}</li>)}
        </ul>
      </section>
      <section>
        <h3 className="mb-2 font-pixel text-lg">Get in touch</h3>
        <a className="break-all underline" href={`mailto:${site.contact.email}`}>
          {site.contact.email}
        </a>
        <div className="mt-3 flex flex-wrap gap-2">
          <RetroLink href={site.contact.phoneHref}>{site.contact.phone}</RetroLink>
          <RetroLink href={site.contact.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </RetroLink>
        </div>
        <p className="mt-3 text-chrome-dim">{site.location}</p>
      </section>
    </div>
  );
}

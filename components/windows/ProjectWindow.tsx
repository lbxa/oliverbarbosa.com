import { FolderGlyph } from "@/components/chrome/glyphs";
import { RetroButton, RetroLink } from "@/components/chrome/RetroButton";
import { ProjectGallery } from "@/components/windows/ProjectGallery";
import { bridgeFile } from "@/content/cad";
import type { Project } from "@/content/projects";

export function ProjectWindow({ project, onOpenCad }: { project: Project; onOpenCad?: () => void }) {
  return (
    <article className="flex flex-col gap-4 p-4 font-sans text-sm leading-relaxed">
      <header className="flex items-start gap-3 border-b border-outline/20 pb-3">
        <FolderGlyph />
        <div className="min-w-0">
          <h2 className="font-pixel text-xl leading-tight">{project.title}</h2>
          <p className="mt-1 text-chrome-dim">{project.tagline}</p>
        </div>
      </header>
      {onOpenCad && (
        <section className="border-b border-outline/20 pb-4">
          <h3 className="font-pixel text-lg">CAD model</h3>
          <p className="mt-1 break-words text-chrome-dim">{bridgeFile.name}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <RetroButton onClick={onOpenCad}>Open in CAD</RetroButton>
            <RetroLink href={bridgeFile.models.glb.url} download>Download GLB</RetroLink>
            <RetroLink href={bridgeFile.source} download>Download DXF</RetroLink>
          </div>
        </section>
      )}
      {project.sections.map((section) => (
        <section key={section.title}>
          <h3 className="mb-2 font-pixel text-lg">{section.title}</h3>
          <ul className="list-disc space-y-2 pl-5">
            {section.items.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
      ))}
      <ProjectGallery images={project.images} title={project.shortTitle} />
    </article>
  );
}

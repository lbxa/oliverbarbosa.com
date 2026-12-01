import { DocGlyph, FolderGlyph } from "@/components/chrome/glyphs";
import { RetroButton, RetroLink } from "@/components/chrome/RetroButton";
import { ProjectGallery } from "@/components/windows/ProjectGallery";
import { bridgeFiles, type CadFile } from "@/content/cad";
import type { Project } from "@/content/projects";

export function ProjectWindow({ project, onOpenCad }: { project: Project; onOpenCad?: (file: CadFile) => void }) {
  const cadFiles = bridgeFiles.filter((file) => file.projectId === project.id);

  return (
    <article className="flex flex-col gap-4 p-4 font-sans text-sm leading-relaxed">
      <header className="flex items-start gap-3 border-b border-outline/20 pb-3">
        <FolderGlyph />
        <div className="min-w-0">
          <h2 className="font-pixel text-xl leading-tight">{project.title}</h2>
          <p className="mt-1 text-chrome-dim">{project.tagline}</p>
        </div>
      </header>
      {onOpenCad && cadFiles.length > 0 && (
        <section className={`grid gap-4 border-b border-outline/20 pb-4 ${project.report ? "sm:grid-cols-2" : ""}`}>
          <div className="min-w-0">
            <h3 className="font-pixel text-lg">CAD models</h3>
            <div className="mt-3 grid gap-3">
              {cadFiles.map((file) => (
                <div key={file.id} className="min-w-0">
                  <p className="break-words text-chrome-dim">{file.name}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <RetroButton onClick={() => onOpenCad(file)}>Open in CAD</RetroButton>
                    <RetroLink href={file.models.glb.url} download>Download GLB</RetroLink>
                    <RetroLink href={file.source} download>{file.sourceLabel}</RetroLink>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {project.report && (
            <aside className="min-w-0 border-t border-outline/20 pt-4 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
              <div className="flex items-start gap-3">
                <DocGlyph className="shrink-0" />
                <div className="min-w-0">
                  <h3 className="font-pixel text-lg">{project.report.title}</h3>
                  <p className="mt-1 break-words text-chrome-dim">{project.report.description}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <RetroLink href={project.report.url} target="_blank" rel="noopener noreferrer">Open PDF</RetroLink>
                <RetroLink href={project.report.url} download>Download PDF</RetroLink>
              </div>
            </aside>
          )}
        </section>
      )}
      <ProjectGallery images={project.images} title={project.shortTitle} />
      {project.sections.map((section) => (
        <section key={section.title}>
          <h3 className="mb-2 font-pixel text-lg">{section.title}</h3>
          <ul className="list-disc space-y-2 pl-5">
            {section.items.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>
      ))}
    </article>
  );
}

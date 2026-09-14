"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { RetroButton, RetroLink } from "@/components/chrome/RetroButton";
import type { ProjectImage } from "@/content/projects";

export function ProjectGallery({
  images,
  title,
}: {
  images: readonly ProjectImage[];
  title: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<ProjectImage | null>(null);

  return (
    <section aria-label={`${title} gallery`} className="border-t border-outline/20 pt-3">
      <h3 className="font-pixel text-lg">Drawings &amp; Models</h3>
      <p className="mb-3 text-chrome-dim">Select an image to take a closer look.</p>
      <div className="grid grid-cols-2 gap-3">
        {images.map((image) => (
          <figure key={image.src} className="min-w-0">
            <button
              type="button"
              aria-label={`Enlarge ${image.alt}`}
              aria-haspopup="dialog"
              className="block w-full cursor-zoom-in border border-outline/30 bg-chrome/30 p-1 focus-visible:outline-2 focus-visible:outline-select"
              onClick={() => {
                setSelected(image);
                dialogRef.current?.showModal();
              }}
            >
              <Image
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                sizes="(max-width: 639px) 45vw, 320px"
                className="aspect-[4/3] h-auto w-full object-contain"
              />
            </button>
            <figcaption className="mt-1 text-xs">{image.alt}</figcaption>
          </figure>
        ))}
      </div>
      {/* Native modal dialog supplies focus containment, Escape, and return
          focus without adding another state machine to the compositor. */}
      <dialog
        ref={dialogRef}
        aria-label={`${title} expanded image`}
        className="fixed inset-0 m-auto max-h-[90dvh] w-[min(1100px,94vw)] overflow-y-auto border-2 border-outline bg-white p-4 text-chrome-ink shadow-xl backdrop:bg-black/70"
        onClose={() => setSelected(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
      >
        <div className="mb-3 flex justify-end">
          <RetroButton autoFocus onClick={() => dialogRef.current?.close()}>
            Close image
          </RetroButton>
        </div>
        {selected && (
          <figure className="flex flex-col gap-3">
            <Image
              src={selected.src}
              alt={selected.alt}
              width={selected.width}
              height={selected.height}
              sizes="(max-width: 1100px) 90vw, 1064px"
              className="max-h-[65dvh] w-full object-contain"
            />
            {selected.legend && (
              <Image
                src={selected.legend.src}
                alt={selected.legend.alt}
                width={selected.legend.width}
                height={selected.legend.height}
                sizes="(max-width: 1100px) 90vw, 1064px"
                className="mx-auto h-auto max-h-[30dvh] w-auto max-w-full object-contain"
              />
            )}
            <figcaption>{selected.alt}</figcaption>
            <div>
              <RetroLink href={selected.src} target="_blank" rel="noopener noreferrer">
                Open full-size image
              </RetroLink>
            </div>
          </figure>
        )}
      </dialog>
    </section>
  );
}

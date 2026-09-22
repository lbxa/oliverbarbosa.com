import { getImageProps } from "next/image";
import { site } from "@/content/site";

export function WelcomeWindow() {
  const { props: previewImage } = getImageProps({
    ...site.previewImage,
    loading: "eager",
    fetchPriority: "high",
    sizes: "(max-width: 640px) 100vw, 112px",
  });
  return (
    <div className="flex flex-col gap-3 p-4 font-sans text-sm leading-relaxed">
      <h2 className="border-b border-outline/20 pb-2 font-pixel text-xl">
        {site.welcome.heading}
      </h2>
      <div className="flex items-start gap-4 max-sm:flex-col">
        {/* Next supplies responsive URLs; this static preview needs no image state. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          {...previewImage}
          alt={previewImage.alt}
          className="h-48 w-28 shrink-0 object-cover max-sm:h-56 max-sm:w-full"
        />
        <div className="flex min-w-0 flex-col gap-3">
          {site.welcome.paragraphs.map((paragraph) => {
            const [before, after] = paragraph.split(site.welcome.emphasis);
            return (
              <p key={paragraph}>
                {after === undefined ? paragraph : <>{before}<strong>{site.welcome.emphasis}</strong>{after}</>}
              </p>
            );
          })}
        </div>
      </div>
    </div>
  );
}

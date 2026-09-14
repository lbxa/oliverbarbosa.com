import { RetroLink } from "@/components/chrome/RetroButton";

export function NotFoundWindow() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 bg-chrome p-6 text-center text-chrome-ink">
      <h2 className="font-pixel text-7xl leading-none">404</h2>
      <div>
        <p className="font-pixel text-lg">Page not found</p>
        <p className="mt-2 max-w-64 text-sm leading-relaxed">
          This page isn’t on the desktop. Let’s get you back.
        </p>
      </div>
      <RetroLink href="/">Return to desktop</RetroLink>
    </div>
  );
}

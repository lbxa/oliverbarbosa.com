type GlyphProps = { className?: string };

/** A model document, distinct from the portfolio's project folders. */
export function CadGlyph({ className }: GlyphProps) {
  return (
    <svg viewBox="0 0 16 16" width="42" height="42" shapeRendering="crispEdges" className={className} aria-hidden>
      <path d="M2 0h8l4 4v12H2z" fill="#26231e" />
      <path d="M3 1h6v4h4v10H3z" fill="#ffffff" />
      <path d="M10 1v3h3z" fill="#a8bbc8" />
      <path d="M4 7l4-2 4 2v5l-4 2-4-2z" fill="#2557b8" />
      <path d="M5 7l3-1 3 1-3 2z" fill="#98c6f0" />
      <path d="M5 8l2 1v3l-2-1z" fill="#cfe4f6" />
      <path d="M8 9l3-1v3l-3 1z" fill="#70a4e0" />
    </svg>
  );
}

/**
 * Pixel-art glyphs in a Windows 98 x vintage-Mac hybrid style: Win98's
 * manila-and-bevel color modelling (highlight top-left, shadow bottom-right,
 * a dithered transition row) inside hard 1px Mac-style black outlines.
 */

/** Manila folder, 16×12 grid scaled 3×. */
export function FolderGlyph({ className }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 16 12"
      width="48"
      height="36"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden
    >
      {/* Outline silhouette: tab + body. */}
      <path d="M1 1h6v2h8v8H1z" fill="#2b241a" />
      {/* Body fill. */}
      <path d="M2 2h4v2h9v6H2z" fill="#f3d97a" />
      {/* Sunlit top: tab ridge and the body's first row. */}
      <path d="M2 2h4v1H2zM2 4h12v1H2z" fill="#fff8cd" />
      {/* Shadowed bottom row and right column. */}
      <path d="M2 9h12v1H2zM13 4h1v5h-1z" fill="#c9a53d" />
      {/* Dithered transition row above the shadow. */}
      <path
        d="M3 8h1v1H3zM5 8h1v1H5zM7 8h1v1H7zM9 8h1v1H9zM11 8h1v1h-1z"
        fill="#c9a53d"
      />
    </svg>
  );
}

/** Document with a folded corner, 12×14 grid scaled 3×. */
export function DocGlyph({ className }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 12 14"
      width="36"
      height="42"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden
    >
      {/* Outline silhouette with the corner cut. */}
      <path d="M2 1h6v3h3v9H2z" fill="#2b241a" />
      {/* Page. */}
      <path d="M3 2h4v3h3v7H3z" fill="#ffffff" />
      {/* Folded corner: dark crease and its paper-shadow. */}
      <path d="M8 1l3 3h-3z" fill="#2b241a" />
      <path d="M7 2h1v2h2v1H7z" fill="#cfc9b8" />
      {/* Title rule in classic system blue, body lines in ink gray. */}
      <path d="M4 6h5v1H4z" fill="#2f5ec4" />
      <path d="M4 8h5v1H4zM4 10h5v1H4z" fill="#5a544a" />
      {/* Bottom-edge shadow. */}
      <path d="M3 11h6v1H3z" fill="#cfc9b8" />
    </svg>
  );
}

/** Oliver's original portfolio mark, shared by the desktop chrome. */
export function MarkGlyph({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="14" fill="#08636a" />
      <circle cx="26" cy="32" r="14" fill="none" stroke="#f7f5ef" strokeWidth="7" />
      <path
        d="M39 16h5.5c7.1 0 11.5 3.8 11.5 9.8 0 3.8-1.9 6.7-5.2 8.4 4.1 1.5 6.7 4.8 6.7 9.6 0 6.7-4.8 10.2-12.4 10.2H39V16Zm7 15c2.6 0 4.2-1.5 4.2-4s-1.6-4-4.4-4H45v8h1Zm.6 16c3.1 0 4.9-1.6 4.9-4.5S49.7 38 46.4 38H45v9h1.6Z"
        fill="#f7f5ef"
      />
      <path d="M11 50h14" stroke="#aa5a3b" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

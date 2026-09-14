import type { Metadata } from "next";
import { DesktopShell } from "@/components/desktop/DesktopShell";

export const metadata: Metadata = {
  title: "404 — Page not found",
  description: "This page could not be found. Return to Oliver Barbosa's desktop portfolio.",
  alternates: { canonical: null },
  robots: {
    index: false,
    follow: true,
    googleBot: { index: false, follow: true },
  },
};

export default function NotFound() {
  return <DesktopShell initialWindow="not-found" />;
}

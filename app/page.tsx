import { DesktopShell } from "@/components/desktop/DesktopShell";
import { JsonLd } from "@/components/seo/JsonLd";

export default function Home() {
  return (
    <>
      <JsonLd />
      <DesktopShell />
    </>
  );
}

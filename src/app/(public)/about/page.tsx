import { InfoPage } from "@/components/layout/info-page";

export default function AboutPage() {
  return (
    <InfoPage
      eyebrow="About PixelMart"
      title="A good place for good digital work."
      description="PixelMart brings independent creators and curious customers together around useful, thoughtfully made digital goods."
    >
      <p>
        Creative work takes time. We want the tools around it to feel clear,
        dependable, and a little more human. PixelMart is being built to make it
        easier to discover resources made by people who care about their craft.
      </p>
      <p>
        From templates and interface kits to illustrations and source code, the
        goal is simple: help makers spend less time starting from scratch and
        more time making something of their own.
      </p>
    </InfoPage>
  );
}

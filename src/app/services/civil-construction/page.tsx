import type { Metadata } from "next";
import { EXPERTISE_DISCIPLINES } from "@content/site-content";
import { buildMetadata } from "@/lib/seo";
import { ServiceDisciplineView } from "@/components/service-discipline-view";

const discipline = EXPERTISE_DISCIPLINES.find((d) => d.slug === "civil-construction")!;

export const metadata: Metadata = buildMetadata({
  title: discipline.heroTitle,
  description: discipline.heroSummary,
});

export default function CivilConstructionPage() {
  return <ServiceDisciplineView discipline={discipline} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SERVICES } from "@content/site-content";
import { buildMetadata } from "@/lib/seo";
import { ServiceDisciplineView } from "@/components/service-discipline-view";

interface ServiceDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return SERVICES.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: ServiceDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = SERVICES.find((s) => s.slug === slug);
  if (!service) {
    return { title: "Service Not Found" };
  }
  return buildMetadata({
    title: service.heroTitle,
    description: service.heroSummary,
  });
}

export default async function ServiceDetailPage({ params }: ServiceDetailPageProps) {
  const { slug } = await params;
  const service = SERVICES.find((s) => s.slug === slug);
  if (!service) {
    notFound();
  }

  return <ServiceDisciplineView discipline={service} />;
}

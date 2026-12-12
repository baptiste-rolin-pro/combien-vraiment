import { categoryMap } from "@/data/categories";
import { getSimulator, simulators } from "@/data/simulators";
import { OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = "Simulateur Combien Vraiment ?";
export const size = OG_SIZE;
export const contentType = "image/png";

export const dynamicParams = false;

export function generateStaticParams() {
  return simulators.map((s) => ({ slug: s.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const sim = getSimulator(slug);
  return renderOgImage({
    title: sim?.title ?? "Simulateur",
    subtitle: sim?.description,
    label: sim ? categoryMap[sim.category].name : undefined,
  });
}

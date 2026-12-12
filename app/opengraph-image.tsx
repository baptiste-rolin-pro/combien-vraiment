import { OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = "Combien Vraiment ? Simulateurs gratuits pour vos finances";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return renderOgImage({
    title: "Et si vous saviez combien ça vous coûte vraiment ?",
    subtitle: "Des simulateurs gratuits pour comprendre vos dépenses et prendre de meilleures décisions.",
  });
}

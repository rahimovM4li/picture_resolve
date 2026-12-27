import { notFound } from "next/navigation";
import { LegalText, legalMeta } from "@/components/LegalText";
import { previewSelection } from "@/lib/cms/read";

export const generateMetadata = () => legalMeta("datenschutz");

export default async function LegalPage() {
  if ((await previewSelection()) !== "pages/datenschutz") notFound();
  return <LegalText slug="datenschutz" />;
}

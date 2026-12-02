import { readPortfolio } from "@/lib/store";
import PortfolioPage from "@/components/portfolio";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const { content } = await readPortfolio();
  return {
    title: content.name + " — Selected Work",
    description: content.intro,
  };
}
export default async function Home() {
  return <PortfolioPage content={(await readPortfolio()).content} />;
}

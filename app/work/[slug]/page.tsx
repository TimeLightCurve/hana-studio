import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header, Footer, Arrow, num } from "@/components/chrome";
import { readPortfolio } from "@/lib/store";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const { content } = await readPortfolio();
  const p = content.projects.find((item) => item.slug === slug);
  return {
    title: (p?.title || "Project") + " — " + content.name,
    description: p?.brief,
  };
}
export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const { content } = await readPortfolio();
  const i = content.projects.findIndex((p) => p.slug === slug);
  if (i < 0) notFound();
  const project = content.projects[i];
  const next = content.projects[(i + 1) % content.projects.length];
  return (
    <div id="top">
      <Header content={content} />
      <main id="main" className="case inset">
        <Link className="text-link" href="/#work">
          <Arrow way="left" /> All work
        </Link>
        <div className="case-hero">
          <div className="case-intro">
            <div className="eyebrow">
              <i className="dot" /> Case study &nbsp;/&nbsp; {num(i + 1)}
            </div>
            <h1>{project.title}</h1>
            <p>{project.brief}</p>
            <div className="mono">
              {project.category} &nbsp;/&nbsp; {project.year}
            </div>
          </div>
          <div className="case-image">
            <Image
              src={project.image}
              alt={project.alt}
              fill
              preload
              sizes="(max-width:680px) 92vw, 48vw"
            />
          </div>
        </div>
        <div className="case-notes">
          {[
            ["Role", project.role],
            ["Process", project.process],
            ["Outcome", project.outcome],
          ].map(([k, v]) => (
            <section key={k}>
              <h2>{k}</h2>
              <p>{v}</p>
            </section>
          ))}
        </div>
        {next.slug !== slug && (
          <Link className="next-work" href={"/work/" + next.slug}>
            <span className="mono">Next project</span>
            {next.title} <Arrow way="right" />
          </Link>
        )}
      </main>
      <Footer content={content} />
    </div>
  );
}

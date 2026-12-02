"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from "motion/react";
import type { Portfolio, Project } from "@/lib/content";
import { Arrow, Footer, Header, num, Star } from "./chrome";

function Hero({ content }: { content: Portfolio }) {
  const [slide, setSlide] = useState(0);
  const reduced = useReducedMotion();
  const projects = content.projects;
  const index = slide % (projects.length || 1);
  const current = projects[index];
  function turn(direction: number) {
    setSlide((index + direction + projects.length) % projects.length);
  }
  return (
    <section className="hero inset" aria-label="Studio introduction">
      <div className="hero-text">
        <div className="eyebrow hero-eyebrow">
          <span className="red-rule" /> Independent visual studio
        </div>
        <motion.h1
          initial={{ y: reduced ? 0 : 12 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <span>{content.headline}</span>
          <em>{content.accent}</em>
        </motion.h1>
        <p className="intro">{content.intro}</p>
        <a className="primary-link" href="#work">
          Explore selected work <Arrow way="down" />
        </a>
        {current && (
          <div className="sheet">
            <div className="sheet-top mono">
              <span>Contact sheet</span>
              <span className="sheet-count">
                {num(index + 1)} / {num(projects.length)}
              </span>
            </div>
            <div className="filmstrip">
              {projects.map((p, i) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => setSlide(i)}
                  className={i === index ? "selected" : ""}
                  aria-label={"Preview " + p.title}
                  aria-pressed={i === index}
                >
                  <Image
                    src={p.image}
                    alt=""
                    width={68}
                    height={48}
                    sizes="68px"
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="hero-picture">
        <AnimatePresence initial={false}>
          <motion.div
            className="plate-image"
            key={current?.image ?? content.aboutImage}
            initial={{ opacity: 0, scale: reduced ? 1 : 1.025 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.48, ease: "easeOut" }}
          >
            <Image
              src={current?.image ?? content.aboutImage}
              alt={current?.alt ?? content.aboutAlt}
              fill
              sizes="(max-width: 680px) 95vw, 52vw"
              preload
            />
          </motion.div>
        </AnimatePresence>
        <div className="plate-label mono">
          <i /> {current ? "Featured series" : "The studio"}
        </div>
        <span className="corner corner-tr" aria-hidden="true" />
        {current && (
          <div className="plate-caption">
            <Link
              className="photo-caption"
              href={"/work/" + current.slug}
              aria-live="polite"
            >
              <span className="mono">
                Fig. {num(index + 1)} &nbsp;/&nbsp; {current.category}
              </span>
              <span className="photo-title">
                {current.title} <Arrow />
              </span>
            </Link>
            {projects.length > 1 && (
              <div className="slide-controls">
                <button
                  onClick={() => turn(-1)}
                  aria-label="Previous featured project"
                >
                  <Arrow way="left" />
                </button>
                <button
                  onClick={() => turn(1)}
                  aria-label="Next featured project"
                >
                  <Arrow way="right" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function ViewIcon({ grid }: { grid: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      width="13"
      height="13"
      fill="currentColor"
    >
      {grid ? (
        <path d="M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z" />
      ) : (
        <path d="M1 2h14v2H1zM1 7h14v2H1zM1 12h14v2H1z" />
      )}
    </svg>
  );
}

function Work({ projects }: { projects: Project[] }) {
  const [grid, setGrid] = useState(true);
  return (
    <section id="work" className="works inset" aria-labelledby="work-title">
      <div className="work-heading">
        <div>
          <div className="eyebrow">
            <i className="dot" /> Project archive
          </div>
          <h2 id="work-title">
            Selected <em>work</em>
            <sup>({num(projects.length)})</sup>
          </h2>
        </div>
        {projects.length > 0 && (
          <div
            className="view-options"
            role="group"
            aria-label="Archive layout"
          >
            <button onClick={() => setGrid(true)} aria-pressed={grid}>
              <ViewIcon grid />
              Grid
            </button>
            <button onClick={() => setGrid(false)} aria-pressed={!grid}>
              <ViewIcon grid={false} />
              Index
            </button>
          </div>
        )}
      </div>
      {projects.length === 0 && (
        <p>
          New projects are in preparation.{" "}
          <a href="#contact">Contact the studio ↗</a>
        </p>
      )}
      <motion.div
        key={grid ? "grid" : "index"}
        initial={{ opacity: 0.8 }}
        animate={{ opacity: 1 }}
        className={grid ? "project-grid" : "project-index"}
      >
        {projects.map((p, i) => (
          <Link className="project" href={"/work/" + p.slug} key={p.slug}>
            <div className="project-cover">
              <Image
                src={p.image}
                alt={p.alt}
                fill
                sizes={grid ? "(max-width:680px) 92vw, 47vw" : "100px"}
              />
              <span className="cover-index mono">
                {num(i + 1)} / {num(projects.length)}
              </span>
            </div>
            <div className="project-info">
              <span className="mono">
                {p.category} <span className="light-slash">/</span> {p.year}
              </span>
              <h3>{p.title}</h3>
            </div>
            <span className="project-arrow">
              <Arrow />
            </span>
          </Link>
        ))}
      </motion.div>
    </section>
  );
}

export default function PortfolioPage({ content }: { content: Portfolio }) {
  return (
    <MotionConfig reducedMotion="user">
      <div id="top">
        <Header content={content} home />
        <main id="main">
          <Hero content={content} />
          <div className="discipline-bar" aria-label="Studio disciplines">
            {content.disciplines
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
              .map((s, i) => (
                <span key={i}>
                  <Star />
                  {s}
                </span>
              ))}
          </div>
          <Work projects={content.projects} />
          <section
            className="about inset"
            id="about"
            aria-labelledby="about-heading"
          >
            <motion.div
              className="about-photo"
              initial={{ y: 14 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <Image
                src={content.aboutImage}
                alt={content.aboutAlt}
                fill
                sizes="(max-width:680px) 92vw, 45vw"
              />
            </motion.div>
            <div className="about-copy">
              <span className="eyebrow">
                <i className="dot" /> About the studio
              </span>
              <h2 id="about-heading">
                Behind the <em>work.</em>
              </h2>
              <p>{content.bio}</p>
              {content.credit && (
                <blockquote>
                  {content.credit}
                  {content.creditBy && <cite>{content.creditBy}</cite>}
                </blockquote>
              )}
              <a className="text-link" href="#contact">
                Get in touch <Arrow />
              </a>
            </div>
          </section>
        </main>
        <Footer content={content} />
      </div>
    </MotionConfig>
  );
}

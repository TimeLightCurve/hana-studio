import Link from "next/link";
import type { Portfolio } from "@/lib/content";

export function Star({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="none"
    >
      <path
        stroke="currentColor"
        strokeWidth="3.8"
        d="M16 1v30M1 16h30M5.4 5.4l21.2 21.2M26.6 5.4 5.4 26.6"
      />
    </svg>
  );
}
export function Arrow({
  way = "up",
}: {
  way?: "up" | "down" | "right" | "left";
}) {
  return (
    <svg
      className={"arrow arrow-" + way}
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 12h15m-6-6 6 6-6 6" />
    </svg>
  );
}
export function Header({
  content,
  home = false,
}: {
  content: Portfolio;
  home?: boolean;
}) {
  const base = home ? "" : "/";
  return (
    <header className="masthead">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Link href="/" className="brand">
        <Star />
        {content.name}
      </Link>
      <nav aria-label="Main navigation">
        <a href={base + "#work"}>Work</a>
        <a href={base + "#about"}>About</a>
        <a href={base + "#contact"}>
          Contact <Arrow />
        </a>
      </nav>
      <a className="availability mono" href={base + "#contact"}>
        <i className="dot" />
        {content.availability}
      </a>
    </header>
  );
}
export function Footer({ content }: { content: Portfolio }) {
  return (
    <footer id="contact">
      <div className="contact-band inset">
        <div>
          <span className="eyebrow">
            <i className="dot" /> Project enquiries
          </span>
          <h2>
            Let’s work <em>together.</em>
          </h2>
        </div>
        <a className="contact-email" href={"mailto:" + content.email}>
          {content.email} <Arrow />
        </a>
      </div>
      <div className="footer-line inset">
        <span>
          © {new Date().getFullYear()} {content.name}
        </span>
        <Link href="/admin">Studio admin</Link>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
export function num(n: number) {
  return String(n).padStart(2, "0");
}

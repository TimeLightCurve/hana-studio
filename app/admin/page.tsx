import Link from "next/link";
import { authenticated } from "@/lib/auth";
import { readPortfolio } from "@/lib/store";
import { Star } from "@/components/chrome";
import { Editor, Login } from "./editor";
import "./admin.css";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Studio editor",
  robots: { index: false, follow: false },
};
export default async function Admin() {
  const allowed = await authenticated();
  const snapshot = await readPortfolio();
  return (
    <main className="admin">
      <header className="admin-bar">
        <Link href="/" className="brand">
          <Star />
          {snapshot.content.name}
        </Link>
        <Link href="/" className="text-link">
          View portfolio ↗
        </Link>
      </header>
      {allowed ? <Editor initial={snapshot} /> : <Login />}
    </main>
  );
}

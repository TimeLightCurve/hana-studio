import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { seed, type Snapshot } from "./content";

export const directory = path.resolve(
  /* turbopackIgnore: true */ process.env.PORTFOLIO_DATA_DIR || "data",
);
const file = path.join(directory, "portfolio.json");
const line = z.string().trim().min(1).max(110);
const paragraph = z.string().trim().min(1).max(1800);
const imagePath = z
  .string()
  .regex(/^\/(images\/[a-z0-9-]+|media\/[a-f0-9-]{36})\.webp$/);
const project = z.object({
  slug: z
    .string()
    .min(1)
    .max(90)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: line,
  category: line,
  year: z.string().regex(/^\d{4}$/),
  image: imagePath,
  alt: line,
  brief: paragraph,
  role: paragraph,
  process: paragraph,
  outcome: paragraph,
});
export const schema = z.object({
  name: line,
  headline: z.string().trim().min(1).max(32),
  accent: z.string().trim().min(1).max(32),
  intro: paragraph,
  availability: line,
  bio: paragraph,
  disciplines: line,
  aboutImage: imagePath,
  aboutAlt: line,
  email: z.email().max(254),
  credit: z.string().trim().max(600),
  creditBy: z.string().trim().max(110),
  projects: z
    .array(project)
    .max(8)
    .refine(
      (items) => new Set(items.map((item) => item.slug)).size === items.length,
      "Project URLs must be unique",
    ),
});

export async function readPortfolio(): Promise<Snapshot> {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT")
      return { revision: "initial", content: seed };
    throw error;
  }
}

// Serialize the revision check and atomic replacement on a single Node server.
let queue = Promise.resolve();
export function publish(expected: string, content: Snapshot["content"]) {
  const job = queue.then(async () => {
    if ((await readPortfolio()).revision !== expected) return null;
    const revision = randomUUID();
    await mkdir(directory, { recursive: true });
    const temporary = path.join(directory, revision + ".tmp");
    await writeFile(temporary, JSON.stringify({ revision, content }, null, 2));
    await rename(temporary, file);
    return revision;
  });
  queue = job.then(
    () => {},
    () => {},
  );
  return job;
}

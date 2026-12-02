"use client";
import Image from "next/image";
import { useActionState, useEffect, useState } from "react";
import type { Portfolio, Project, Snapshot } from "@/lib/content";
import { login, logout, saveContent, uploadImage } from "./actions";

type FieldProps = {
  label: string;
  value: string;
  update: (value: string) => void;
  long?: boolean;
  max?: number;
  optional?: boolean;
  type?: string;
};
function Field({
  label,
  value,
  update,
  long,
  max = long ? 1800 : 110,
  optional,
  type = "text",
}: FieldProps) {
  const props = {
    value,
    required: !optional,
    maxLength: max,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      update(e.target.value),
  };
  return (
    <label className={"field" + (long ? " wide" : "")}>
      <span>{label}</span>
      {long ? (
        <textarea rows={3} {...props} />
      ) : (
        <input type={type} {...props} />
      )}
    </label>
  );
}

function Photo({
  src,
  update,
  onBusy,
}: {
  src: string;
  update: (url: string) => void;
  onBusy: (busy: boolean) => void;
}) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function choose(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setMessage("Choose an image under 8 MB.");
      return;
    }
    setBusy(true);
    onBusy(true);
    setMessage("Uploading image…");
    try {
      const data = new FormData();
      data.set("file", file);
      const result = await uploadImage(data);
      if (result.url) {
        update(result.url);
        setMessage("Image ready to publish.");
      } else setMessage(result.error || "Upload failed. Try again.");
    } catch {
      setMessage("Upload failed. Try again.");
    } finally {
      setBusy(false);
      onBusy(false);
    }
  }
  return (
    <div className="editor-photo wide">
      <Image src={src} alt="Current image preview" width={110} height={90} />
      <div>
        <label className="field">
          <span>Replace image</span>
          <input
            type="file"
            accept="image/jpeg,image/webp,image/png"
            disabled={busy}
            onChange={(e) => void choose(e.currentTarget)}
          />
        </label>
        <small>JPEG, PNG, or WebP · up to 8 MB</small>
        <p role="status">{message}</p>
      </div>
    </div>
  );
}

export function Login() {
  const [error, action, pending] = useActionState(login, "");
  return (
    <section className="login">
      <div className="eyebrow">
        <i className="dot" /> Portfolio administration
      </div>
      <h1>
        Studio <em>editor.</em>
      </h1>
      <p>Sign in to edit your portfolio and publish new work.</p>
      <form action={action}>
        <label className="field">
          <span>Admin password</span>
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <button className="admin-primary" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </section>
  );
}

const emptyProject = (): Project => ({
  slug: "project-" + crypto.randomUUID().slice(0, 8),
  title: "Untitled project",
  category: "",
  year: String(new Date().getFullYear()),
  image: "/images/figure-study.webp",
  alt: "",
  brief: "",
  role: "",
  process: "",
  outcome: "",
});
type Mode = "Projects" | "Studio";
export function Editor({ initial }: { initial: Snapshot }) {
  const [draft, setDraft] = useState(initial.content);
  const [published, setPublished] = useState(initial);
  const [mode, setMode] = useState<Mode>("Projects");
  const [index, setIndex] = useState(0);
  const [remove, setRemove] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const dirty = JSON.stringify(draft) !== JSON.stringify(published.content);
  const busy = uploading || saving;
  const project = draft.projects[index];
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function change(fn: (p: Portfolio) => Portfolio) {
    setStatus("");
    setDraft(fn);
  }
  function site(key: keyof Omit<Portfolio, "projects">, value: string) {
    change((p) => ({ ...p, [key]: value }));
  }
  function edit(key: keyof Project, value: string) {
    change((p) => ({
      ...p,
      projects: p.projects.map((item, i) =>
        i === index ? { ...item, [key]: value } : item,
      ),
    }));
  }
  function select(i: number) {
    setIndex(i);
    setRemove(false);
  }
  function move(step: number) {
    const to = index + step;
    const items = draft.projects.slice();
    [items[to], items[index]] = [items[index], items[to]];
    change((p) => ({ ...p, projects: items }));
    select(to);
  }
  async function save() {
    setSaving(true);
    setStatus("Publishing…");
    try {
      const result = await saveContent(published.revision, draft);
      if (result.revision) {
        setPublished({ revision: result.revision, content: draft });
        setStatus("Published. Your portfolio is up to date.");
      } else setStatus(result.error || "Could not publish changes.");
    } catch {
      setStatus("Could not publish. Your edits are still here. Try again.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="editor">
      <div className="editor-heading">
        <div>
          <div className="eyebrow">
            <i className="dot" /> Administration
          </div>
          <h1>
            Studio <em>editor.</em>
          </h1>
        </div>
        <form
          action={logout}
          onSubmit={(e) => {
            if (
              dirty &&
              !window.confirm("Discard unpublished edits and sign out?")
            )
              e.preventDefault();
          }}
        >
          <button className="subtle" disabled={busy}>
            Sign out
          </button>
        </form>
      </div>
      <div className="editor-tools">
        <div className="admin-tabs">
          {(["Projects", "Studio"] as const).map((m) => (
            <button
              key={m}
              aria-pressed={mode === m}
              disabled={busy}
              onClick={() => setMode(m)}
            >
              {m}
            </button>
          ))}
        </div>
        <button
          className="admin-primary"
          onClick={() => void save()}
          disabled={busy || !dirty}
        >
          {saving ? "Publishing…" : "Publish changes"}
        </button>
      </div>
      <p className="save-status" role="status">
        {status || (dirty ? "Unpublished changes" : "All changes published")}
      </p>
      <fieldset disabled={busy} className="editor-body">
        {mode === "Studio" ? (
          <div className="studio-form">
            <h2>Studio profile</h2>
            <div className="field-grid">
              <Field
                label="Studio name"
                value={draft.name}
                update={(v) => site("name", v)}
              />
              <Field
                label="Availability"
                value={draft.availability}
                update={(v) => site("availability", v)}
              />
              <Field
                label="Hero title"
                value={draft.headline}
                max={32}
                update={(v) => site("headline", v)}
              />
              <Field
                label="Italic title line"
                value={draft.accent}
                max={32}
                update={(v) => site("accent", v)}
              />
              <Field
                label="Introduction"
                long
                value={draft.intro}
                update={(v) => site("intro", v)}
              />
              <Field
                label="Disciplines (comma-separated)"
                value={draft.disciplines}
                update={(v) => site("disciplines", v)}
              />
              <Field
                label="Contact email"
                type="email"
                max={254}
                value={draft.email}
                update={(v) => site("email", v)}
              />
              <Field
                label="About the studio"
                long
                value={draft.bio}
                update={(v) => site("bio", v)}
              />
              <Photo
                src={draft.aboutImage}
                onBusy={setUploading}
                update={(v) => site("aboutImage", v)}
              />
              <Field
                label="About image description"
                value={draft.aboutAlt}
                update={(v) => site("aboutAlt", v)}
              />
              <Field
                label="Testimonial attribution (optional)"
                optional
                value={draft.creditBy}
                update={(v) => site("creditBy", v)}
              />
              <Field
                label="Testimonial (optional)"
                optional
                long
                max={600}
                value={draft.credit}
                update={(v) => site("credit", v)}
              />
            </div>
          </div>
        ) : (
          <div className="project-editor">
            <aside className="project-picker">
              <span className="eyebrow">
                Selected projects · {draft.projects.length}/8
              </span>
              {draft.projects.map((p, i) => (
                <button
                  key={i}
                  className="picker-row"
                  aria-pressed={index === i}
                  onClick={() => select(i)}
                >
                  <Image src={p.image} width={46} height={39} alt="" />
                  <span>{p.title || "Untitled project"}</span>
                </button>
              ))}
              <button
                className="subtle"
                disabled={draft.projects.length >= 8}
                onClick={() => {
                  change((p) => ({
                    ...p,
                    projects: [...p.projects, emptyProject()],
                  }));
                  select(draft.projects.length);
                }}
              >
                + Add project
              </button>
            </aside>
            {project ? (
              <div className="project-form">
                <div className="form-heading">
                  <h2>Project details</h2>
                  <div className="order">
                    <button
                      className="subtle"
                      disabled={index === 0}
                      onClick={() => move(-1)}
                    >
                      Move up
                    </button>
                    <button
                      className="subtle"
                      disabled={index === draft.projects.length - 1}
                      onClick={() => move(1)}
                    >
                      Move down
                    </button>
                  </div>
                </div>
                <div className="field-grid" key={index}>
                  <Field
                    label="Project title"
                    value={project.title}
                    update={(v) => edit("title", v)}
                  />
                  <Field
                    label="URL slug"
                    value={project.slug}
                    max={90}
                    update={(v) => edit("slug", v)}
                  />
                  <Field
                    label="Discipline"
                    value={project.category}
                    update={(v) => edit("category", v)}
                  />
                  <Field
                    label="Year"
                    value={project.year}
                    max={4}
                    update={(v) => edit("year", v)}
                  />
                  <Photo
                    src={project.image}
                    update={(v) => edit("image", v)}
                    onBusy={setUploading}
                  />
                  <Field
                    label="Image description"
                    value={project.alt}
                    update={(v) => edit("alt", v)}
                  />
                  <Field
                    label="Role"
                    max={1800}
                    value={project.role}
                    update={(v) => edit("role", v)}
                  />
                  <Field
                    label="Brief"
                    long
                    value={project.brief}
                    update={(v) => edit("brief", v)}
                  />
                  <Field
                    label="Process"
                    long
                    value={project.process}
                    update={(v) => edit("process", v)}
                  />
                  <Field
                    label="Outcome"
                    long
                    value={project.outcome}
                    update={(v) => edit("outcome", v)}
                  />
                </div>
                <div className="remove-row">
                  {remove ? (
                    <>
                      <span>Remove this project from the draft?</span>
                      <button
                        className="danger"
                        onClick={() => {
                          change((p) => ({
                            ...p,
                            projects: p.projects.filter((_, i) => i !== index),
                          }));
                          select(Math.max(0, index - 1));
                        }}
                      >
                        Remove from draft
                      </button>
                      <button
                        className="subtle"
                        onClick={() => setRemove(false)}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button className="danger" onClick={() => setRemove(true)}>
                      Remove project
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <h2>No projects yet</h2>
                <p>Add your first project to begin the archive.</p>
              </div>
            )}
          </div>
        )}
      </fieldset>
    </div>
  );
}

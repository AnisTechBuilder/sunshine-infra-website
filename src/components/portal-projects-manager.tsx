"use client";

import Image from "next/image";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Edit3, Plus, Trash2, Upload } from "lucide-react";
import type { PortalProjectRecord } from "@/lib/projects-data";
import {
  isAllowedProjectImageMime,
  isAllowedProjectImageSize,
  slugifyProjectTitle,
} from "@/lib/project-schema";
import type { ProjectCategorySlug, ProjectStatus } from "@content/site-content";

interface PortalProjectsManagerProps {
  initialProjects: PortalProjectRecord[];
  canEdit: boolean;
  dbConfigured: boolean;
}

interface ProjectDraft {
  id?: string;
  title: string;
  slug: string;
  category: ProjectCategorySlug;
  status: ProjectStatus;
  location: string;
  summary: string;
  description: string;
  progressPercent: number;
  startDate: string;
  targetDate: string;
  completedDate: string;
  isPublished: boolean;
  isSample: boolean;
}

const EMPTY_DRAFT: ProjectDraft = {
  title: "",
  slug: "",
  category: "residential",
  status: "upcoming",
  location: "",
  summary: "",
  description: "",
  progressPercent: 0,
  startDate: "",
  targetDate: "",
  completedDate: "",
  isPublished: false,
  isSample: false,
};

export function PortalProjectsManager({
  initialProjects,
  canEdit,
  dbConfigured,
}: PortalProjectsManagerProps) {
  const [projects, setProjects] = useState<PortalProjectRecord[]>(initialProjects);
  const [draft, setDraft] = useState<ProjectDraft>(EMPTY_DRAFT);
  const [editorOpen, setEditorOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingFor, setUploadingFor] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function refreshProjects() {
    const res = await fetch("/api/portal/projects");
    if (res.ok) {
      const data = (await res.json()) as { projects?: PortalProjectRecord[] };
      if (data.projects) setProjects(data.projects);
    }
  }

  function openNew() {
    setError(null);
    setNotice(null);
    setDraft(EMPTY_DRAFT);
    setEditorOpen(true);
  }

  function openEdit(project: PortalProjectRecord) {
    setError(null);
    setNotice(null);
    setDraft({
      id: project.id,
      title: project.title,
      slug: project.slug,
      category: project.category,
      status: project.status,
      location: project.location,
      summary: project.summary,
      description: project.description,
      progressPercent: project.progressPercent,
      startDate: project.startDate ?? "",
      targetDate: project.targetDate ?? "",
      completedDate: project.completedDate ?? "",
      isPublished: project.isPublished,
      isSample: project.isSample,
    });
    setEditorOpen(true);
  }

  function handleStatusChange(newStatus: ProjectStatus) {
    setDraft((prev) => ({
      ...prev,
      status: newStatus,
      progressPercent: newStatus === "completed" ? 100 : prev.progressPercent,
    }));
  }

  async function handleSaveProject(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSaving(true);

    try {
      const isEdit = Boolean(draft.id);
      const url = isEdit ? `/api/portal/projects/${draft.id}` : "/api/portal/projects";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: draft.title,
          slug: draft.slug || slugifyProjectTitle(draft.title),
          category: draft.category,
          status: draft.status,
          location: draft.location,
          summary: draft.summary,
          description: draft.description,
          progressPercent: draft.status === "completed" ? 100 : draft.progressPercent,
          startDate: draft.startDate || null,
          targetDate: draft.targetDate || null,
          completedDate: draft.completedDate || null,
          isPublished: draft.isPublished,
          isSample: draft.isSample,
        }),
      });

      const result = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !result.ok) {
        setError(result.error ?? "Failed to save project.");
        return;
      }

      await refreshProjects();
      setEditorOpen(false);
      setNotice(isEdit ? "Project updated." : "Project created.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteProject(projectId: string) {
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/portal/projects/${projectId}`, { method: "DELETE" });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      setError(data.error ?? "Failed to delete project.");
      return;
    }
    setConfirmDeleteId(null);
    await refreshProjects();
    setNotice("Project and associated storage photos deleted.");
  }

  async function handlePhotoUpload(projectId: string, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setNotice(null);

    if (!isAllowedProjectImageMime(file.type)) {
      setError("Only JPG, PNG, and WebP files are accepted.");
      return;
    }
    if (!isAllowedProjectImageSize(file.size)) {
      setError("Each photo must be 10 MB or smaller.");
      return;
    }

    setUploadingFor(projectId);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("caption", file.name.replace(/\.[^.]+$/, ""));
      formData.append("isCover", "false");

      const res = await fetch(`/api/portal/projects/${projectId}/images`, {
        method: "POST",
        body: formData,
      });
      const result = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !result.ok) {
        setError(result.error ?? "Upload failed.");
        return;
      }

      await refreshProjects();
      setNotice("Photo compressed to WebP and uploaded to private storage.");
    } finally {
      setUploadingFor(null);
      e.target.value = "";
    }
  }

  async function handleDeleteImage(projectId: string, imageId: string) {
    setError(null);
    const res = await fetch(
      `/api/portal/projects/${projectId}/images?imageId=${encodeURIComponent(imageId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      await refreshProjects();
      setNotice("Photo removed.");
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant pb-6">
        <div>
          <span className="font-label text-label-md uppercase text-antique-gold">
            Portfolio &amp; Execution
          </span>
          <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.15] text-on-surface">
            Project Management
          </h1>
        </div>
        {canEdit && dbConfigured && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] bg-matte-black text-warm-ivory px-6 py-3 font-label text-label-md uppercase hover:bg-champagne-gold hover:text-on-accent transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>New Project</span>
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="bg-sand-linen border-l-4 border-matte-black p-4 text-body-sm text-red-900">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="bg-sand-linen border-l-4 border-champagne-gold p-4 text-body-sm">
          {notice}
        </div>
      )}

      {/* Project Create / Edit Form */}
      {editorOpen && canEdit && (
        <form
          onSubmit={handleSaveProject}
          className="bg-sand-linen border border-outline-variant border-t-2 border-t-champagne-gold p-6 sm:p-8 flex flex-col gap-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface">
              {draft.id ? "Edit Project" : "Add New Project"}
            </h2>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="min-h-[44px] px-4 font-label text-label-sm uppercase border border-outline-variant"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="proj-title" className="font-label text-label-sm uppercase">
                Project Title *
              </label>
              <input
                id="proj-title"
                required
                value={draft.title}
                onChange={(e) => {
                  const val = e.target.value;
                  setDraft((p) => ({
                    ...p,
                    title: val,
                    slug: p.id ? p.slug : slugifyProjectTitle(val),
                  }));
                }}
                className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-2.5 text-body-md"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="proj-slug" className="font-label text-label-sm uppercase">
                URL Slug *
              </label>
              <input
                id="proj-slug"
                required
                value={draft.slug}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, slug: slugifyProjectTitle(e.target.value) }))
                }
                className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-2.5 text-body-md"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="proj-category" className="font-label text-label-sm uppercase">
                Category *
              </label>
              <select
                id="proj-category"
                value={draft.category}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, category: e.target.value as ProjectCategorySlug }))
                }
                className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-2.5 text-body-md"
              >
                <option value="residential">Residential</option>
                <option value="commercial">Commercial</option>
                <option value="interior">Interior Design</option>
                <option value="civil">Civil Construction</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="proj-status" className="font-label text-label-sm uppercase">
                Status *
              </label>
              <select
                id="proj-status"
                value={draft.status}
                onChange={(e) => handleStatusChange(e.target.value as ProjectStatus)}
                className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-2.5 text-body-md"
              >
                <option value="upcoming">Upcoming</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed (sets 100%)</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="proj-location" className="font-label text-label-sm uppercase">
                Location
              </label>
              <input
                id="proj-location"
                value={draft.location}
                onChange={(e) => setDraft((p) => ({ ...p, location: e.target.value }))}
                className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-2.5 text-body-md"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="proj-progress" className="font-label text-label-sm uppercase">
                Progress ({draft.status === "completed" ? 100 : draft.progressPercent}%)
              </label>
              <div className="flex items-center gap-4 min-h-[44px]">
                <input
                  id="proj-progress"
                  type="range"
                  min={0}
                  max={100}
                  disabled={draft.status === "completed"}
                  value={draft.status === "completed" ? 100 : draft.progressPercent}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, progressPercent: Number(e.target.value) }))
                  }
                  className="flex-1 accent-matte-black"
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  aria-label="Progress percent"
                  disabled={draft.status === "completed"}
                  value={draft.status === "completed" ? 100 : draft.progressPercent}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      progressPercent: Math.max(0, Math.min(100, Number(e.target.value))),
                    }))
                  }
                  className="w-20 min-h-[44px] bg-warm-ivory border border-outline px-2 text-center tabular-nums"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="proj-start" className="font-label text-label-sm uppercase">
                Start Date
              </label>
              <input
                id="proj-start"
                type="date"
                value={draft.startDate}
                onChange={(e) => setDraft((p) => ({ ...p, startDate: e.target.value }))}
                className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-2 text-body-md"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="proj-target" className="font-label text-label-sm uppercase">
                Target Date
              </label>
              <input
                id="proj-target"
                type="date"
                value={draft.targetDate}
                onChange={(e) => setDraft((p) => ({ ...p, targetDate: e.target.value }))}
                className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-2 text-body-md"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="proj-summary" className="font-label text-label-sm uppercase">
              Short Summary
            </label>
            <input
              id="proj-summary"
              value={draft.summary}
              onChange={(e) => setDraft((p) => ({ ...p, summary: e.target.value }))}
              className="w-full min-h-[44px] bg-warm-ivory border border-outline px-4 py-2.5 text-body-md"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="proj-desc" className="font-label text-label-sm uppercase">
              Detailed Description
            </label>
            <textarea
              id="proj-desc"
              rows={4}
              value={draft.description}
              onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))}
              className="w-full bg-warm-ivory border border-outline px-4 py-3 text-body-md"
            />
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 min-h-[44px] cursor-pointer">
              <input
                type="checkbox"
                checked={draft.isPublished}
                onChange={(e) => setDraft((p) => ({ ...p, isPublished: e.target.checked }))}
                className="w-5 h-5 accent-matte-black"
              />
              <span className="font-body text-body-sm">
                Published (visible on public Projects page)
              </span>
            </label>
            <label className="inline-flex items-center gap-2 min-h-[44px] cursor-pointer">
              <input
                type="checkbox"
                checked={draft.isSample}
                onChange={(e) => setDraft((p) => ({ ...p, isSample: e.target.checked }))}
                className="w-5 h-5 accent-matte-black"
              />
              <span className="font-body text-body-sm">Mark as SAMPLE project</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="self-start min-h-[48px] bg-matte-black text-warm-ivory px-8 py-3 font-label text-label-md uppercase hover:bg-champagne-gold hover:text-on-accent"
          >
            {saving ? "Saving..." : draft.id ? "Update Project" : "Create Project"}
          </button>
        </form>
      )}

      {/* Projects List */}
      {projects.length === 0 ? (
        <div className="bg-sand-linen/60 border border-outline-variant p-8 text-body-md text-on-surface-variant">
          No projects found in the database yet.
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {projects.map((project) => (
            <article
              key={project.id}
              className="bg-sand-linen/50 border border-outline-variant p-6 flex flex-col gap-5"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 bg-matte-black text-warm-ivory font-label text-label-sm uppercase">
                      {project.status}
                    </span>
                    <span className="px-2.5 py-0.5 border border-outline-variant font-label text-label-sm uppercase">
                      {project.category}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 font-label text-label-sm uppercase border ${
                        project.isPublished
                          ? "border-champagne-gold bg-champagne-gold/20"
                          : "border-outline-variant text-on-surface-variant"
                      }`}
                    >
                      {project.isPublished ? "Published" : "Unpublished"}
                    </span>
                    {project.isSample && (
                      <span className="px-2.5 py-0.5 border border-antique-gold text-antique-gold font-label text-label-sm uppercase">
                        SAMPLE
                      </span>
                    )}
                  </div>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    {project.title}
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {project.location || "No location"} · Progress: {project.progressPercent}%
                  </p>
                </div>

                {canEdit && (
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 border border-champagne-gold bg-warm-ivory font-label text-label-sm uppercase cursor-pointer hover:bg-champagne-gold hover:text-on-accent transition-colors">
                      <Upload className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {uploadingFor === project.id ? "Compressing..." : "Upload Photo (WebP)"}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={uploadingFor === project.id}
                        onChange={(e) => void handlePhotoUpload(project.id, e)}
                        className="sr-only"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => openEdit(project)}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 border border-matte-black font-label text-label-sm uppercase hover:bg-matte-black hover:text-warm-ivory transition-colors"
                    >
                      <Edit3 className="w-4 h-4" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    {confirmDeleteId === project.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleDeleteProject(project.id)}
                          className="min-h-[44px] px-4 py-2 bg-red-800 text-white font-label text-label-sm uppercase"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[44px] px-3 py-2 border border-outline-variant font-label text-label-sm uppercase"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(project.id)}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 border border-red-800/60 text-red-900 font-label text-label-sm uppercase hover:bg-red-800 hover:text-white transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 bg-warm-ivory border border-outline-variant overflow-hidden">
                <div
                  className="h-full bg-champagne-gold"
                  style={{ width: `${project.progressPercent}%` }}
                />
              </div>

              {/* Uploaded Photos */}
              {project.images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                  {project.images.map((img) => (
                    <div
                      key={img.id}
                      className="relative aspect-[4/3] bg-warm-ivory border border-outline-variant overflow-hidden group"
                    >
                      <Image
                        src={img.url}
                        alt={img.caption || project.title}
                        width={400}
                        height={300}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      {canEdit && (
                        <button
                          type="button"
                          aria-label="Delete photo"
                          onClick={() => void handleDeleteImage(project.id, img.id)}
                          className="absolute top-1.5 right-1.5 w-8 h-8 bg-matte-black/85 text-warm-ivory inline-flex items-center justify-center opacity-90 hover:bg-red-800"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

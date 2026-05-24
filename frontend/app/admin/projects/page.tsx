"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Plus,
  Search,
  FolderKanban,
  Calendar,
  Users,
  Layers,
  MoreVertical,
  Pencil,
  Trash2,
  CheckCircle2,
  CircleDot,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { projectService } from "@/src/services/project.service";
import type { ProjectWithStats, ProjectStatus } from "@/src/types";

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "All Statuses" },
  { value: "PLANNED", label: "Planned" },
  { value: "ACTIVE", label: "Active" },
  { value: "COMPLETED", label: "Completed" },
  { value: "ARCHIVED", label: "Archived" },
];

const statusVariant: Record<ProjectStatus, "default" | "info" | "success" | "warning" | "outline"> = {
  PLANNED: "default",
  ACTIVE: "info",
  COMPLETED: "success",
  ARCHIVED: "outline",
};

const statusLabel: Record<ProjectStatus, string> = {
  PLANNED: "Planned",
  ACTIVE: "Active",
  COMPLETED: "Completed",
  ARCHIVED: "Archived",
};

function formatDate(d?: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatBudget(b?: number | null) {
  if (b == null) return null;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(b);
}

export default function ProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [clientFilter, setClientFilter] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const data = await projectService.list({
        search: search || undefined,
        status: statusFilter || undefined,
        client: clientFilter || undefined,
      });
      setProjects(data);
    } catch {
      toast.error("Failed to load projects");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, clientFilter]);

  useEffect(() => {
    const t = setTimeout(fetchProjects, 300);
    return () => clearTimeout(t);
  }, [fetchProjects]);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This will also delete all sprints and tasks.`)) return;
    setDeletingId(id);
    try {
      await projectService.remove(id);
      toast.success("Project deleted");
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch {
      toast.error("Failed to delete project");
    } finally {
      setDeletingId(null);
      setOpenMenuId(null);
    }
  };

  return (
    <div className="space-y-6" onClick={() => setOpenMenuId(null)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Projects</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {projects.length} project{projects.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/projects/new">
            <Plus size={16} className="mr-2" />
            New Project
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search projects…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 h-9 rounded-md border border-input bg-transparent text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Filter by client…"
          value={clientFilter}
          onChange={(e) => setClientFilter(e.target.value)}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring w-44"
        />
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-52 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <FolderKanban size={40} className="text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-slate-500 dark:text-slate-400 font-medium">No projects found</p>
          <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">
            Adjust your filters or create a new project
          </p>
          <Button asChild className="mt-4">
            <Link href="/admin/projects/new">
              <Plus size={15} className="mr-2" />
              New Project
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {projects.map((project) => {
            const progress =
              project.totalTasks > 0
                ? Math.round((project.completedTasks / project.totalTasks) * 100)
                : 0;

            return (
              <Card
                key={project.id}
                className="group relative overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => router.push(`/admin/projects/${project.id}`)}
              >
                {/* Thumbnail strip */}
                {project.thumbnail ? (
                  <img
                    src={project.thumbnail}
                    alt={project.name}
                    className="w-full h-28 object-cover"
                  />
                ) : (
                  <div className="w-full h-28 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <FolderKanban size={32} className="text-primary/40" />
                  </div>
                )}

                <CardContent className="p-4 space-y-3">
                  {/* Title row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-900 dark:text-white truncate">
                        {project.name}
                      </h3>
                      {project.client && (
                        <p className="text-xs text-slate-400 truncate">{project.client}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Badge variant={statusVariant[project.status]}>
                        {statusLabel[project.status]}
                      </Badge>
                      {/* Actions menu */}
                      <div className="relative" onClick={(e) => e.stopPropagation()}>
                        <button
                          className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400"
                          onClick={() => setOpenMenuId(openMenuId === project.id ? null : project.id)}
                        >
                          <MoreVertical size={14} />
                        </button>
                        {openMenuId === project.id && (
                          <div className="absolute right-0 top-7 w-36 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 py-1 z-10">
                            <Link
                              href={`/admin/projects/${project.id}/edit`}
                              className="flex items-center gap-2 px-3 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                              onClick={() => setOpenMenuId(null)}
                            >
                              <Pencil size={12} />
                              Edit project
                            </Link>
                            <button
                              disabled={deletingId === project.id}
                              onClick={() => handleDelete(project.id, project.name)}
                              className="flex items-center gap-2 w-full px-3 py-2 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50"
                            >
                              <Trash2 size={12} />
                              {deletingId === project.id ? "Deleting…" : "Delete"}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Progress */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Tasks progress
                      </span>
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        {project.completedTasks}/{project.totalTasks}
                      </span>
                    </div>
                    <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Meta row */}
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Layers size={11} />
                      {project._count.sprints} sprint{project._count.sprints !== 1 ? "s" : ""}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users size={11} />
                      {project._count.members} member{project._count.members !== 1 ? "s" : ""}
                    </span>
                    {project.budget && (
                      <span className="ml-auto font-medium text-slate-500">
                        {formatBudget(project.budget)}
                      </span>
                    )}
                  </div>

                  {/* Dates */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Calendar size={11} />
                    {formatDate(project.startDate)} → {formatDate(project.endDate)}
                  </div>

                  {/* Quick stats */}
                  <div className="flex items-center gap-3 pt-1 border-t border-slate-100 dark:border-slate-700 text-xs">
                    <span className="flex items-center gap-1 text-slate-500">
                      <CircleDot size={11} className="text-blue-400" />
                      {project.totalTasks} total
                    </span>
                    <span className="flex items-center gap-1 text-slate-500">
                      <CheckCircle2 size={11} className="text-green-500" />
                      {project.completedTasks} done
                    </span>
                    <span className="ml-auto font-semibold text-slate-700 dark:text-slate-300">
                      {progress}%
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Calendar,
  DollarSign,
  Users,
  CheckCircle2,
  CircleDot,
  FolderKanban,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { projectService } from "@/src/services/project.service";
import SprintManager from "../_components/SprintManager";
import type { ProjectDetail, ProjectStatus, SprintWithStats } from "@/src/types";
import { getInitials } from "@/src/utils/helpers";

const statusVariant: Record<ProjectStatus, "default" | "info" | "success" | "warning" | "outline"> =
  { PLANNED: "default", ACTIVE: "info", COMPLETED: "success", ARCHIVED: "outline" };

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
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(b);
}

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [deletingProject, setDeletingProject] = useState(false);

  useEffect(() => {
    projectService
      .getById(id)
      .then(setProject)
      .catch(() => toast.error("Failed to load project"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDeleteProject = async () => {
    if (!project) return;
    if (!confirm(`Delete "${project.name}"? This will also delete all sprints and tasks.`)) return;
    setDeletingProject(true);
    try {
      await projectService.remove(id);
      toast.success("Project deleted");
      router.push("/admin/projects");
    } catch {
      toast.error("Failed to delete project");
      setDeletingProject(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-32 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
        <div className="h-64 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-20 text-slate-500">
        Project not found.{" "}
        <Link href="/admin/projects" className="text-primary hover:underline">
          Back to projects
        </Link>
      </div>
    );
  }

  const allTasks = project.sprints.flatMap((s) => s.tasks);
  const totalTasks = allTasks.length;
  const completedTasks = allTasks.filter((t) => t.status === "DONE").length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Shape project sprints for SprintManager (adds _count from tasks array length)
  const sprintsForManager: SprintWithStats[] = project.sprints.map((s) => ({
    ...s,
    _count: { tasks: s.tasks.length },
  }));

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link
          href="/admin/projects"
          className="hover:text-slate-700 dark:hover:text-slate-300 inline-flex items-center gap-1"
        >
          <ArrowLeft size={14} />
          Projects
        </Link>
        <span>/</span>
        <span className="text-slate-900 dark:text-white font-medium truncate">{project.name}</span>
      </div>

      {/* Header card */}
      <Card className="overflow-hidden">
        {project.thumbnail ? (
          <img src={project.thumbnail} alt={project.name} className="w-full h-36 object-cover" />
        ) : (
          <div className="w-full h-20 bg-linear-to-br from-primary/20 to-primary/5 flex items-center justify-center">
            <FolderKanban size={28} className="text-primary/40" />
          </div>
        )}
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">{project.name}</h1>
                <Badge variant={statusVariant[project.status]}>{statusLabel[project.status]}</Badge>
              </div>
              {project.client && (
                <p className="text-sm text-slate-500">
                  Client:{" "}
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {project.client}
                  </span>
                </p>
              )}
              {project.description && (
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-2xl">
                  {project.description}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button variant="outline" size="sm" asChild>
                <Link href={`/admin/projects/${id}/edit`}>
                  <Pencil size={13} className="mr-1.5" />
                  Edit
                </Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20"
                disabled={deletingProject}
                onClick={handleDeleteProject}
              >
                <Trash2 size={13} className="mr-1.5" />
                Delete
              </Button>
            </div>
          </div>

          {/* Stats row */}
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { icon: Calendar, label: "Start", value: formatDate(project.startDate) },
              { icon: Calendar, label: "End", value: formatDate(project.endDate) },
              { icon: DollarSign, label: "Budget", value: formatBudget(project.budget) ?? "—" },
              { icon: Users, label: "Members", value: String(project._count.members) },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-slate-50 dark:bg-slate-800/50 rounded-lg px-3 py-2">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-0.5">
                  <Icon size={11} />
                  {label}
                </div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{value}</p>
              </div>
            ))}
          </div>

          {/* Progress */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
              <span className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <CircleDot size={11} className="text-blue-400" />
                  {totalTasks} total tasks
                </span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 size={11} className="text-green-500" />
                  {completedTasks} completed
                </span>
              </span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">{progress}%</span>
            </div>
            <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Members */}
      {project.members.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
              <Users size={14} />
              Team Members ({project.members.length})
            </p>
            <div className="flex flex-wrap gap-3">
              {project.members.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 rounded-lg px-3 py-2"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-semibold shrink-0">
                    {getInitials(m.user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-900 dark:text-white truncate">
                      {m.user.name}
                    </p>
                    <p className="text-xs text-slate-400 capitalize">{m.role.toLowerCase()}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sprint management */}
      <SprintManager projectId={id} initialSprints={sprintsForManager} />
    </div>
  );
}

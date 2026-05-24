"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ChevronDown,
  ChevronRight,
  Calendar,
  DollarSign,
  Users,
  ArrowLeft,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { projectService } from "@/src/services/project.service";
import type { ProjectDetail, TaskStatus, Priority } from "@/src/types";
import { getInitials } from "@/src/utils/helpers";
import { cn } from "@/lib/utils";

const statusVariant: Record<string, "default" | "info" | "success" | "warning" | "danger"> = {
  PLANNED: "default",
  ACTIVE: "info",
  COMPLETED: "success",
  ARCHIVED: "warning",
  TODO: "default",
  IN_PROGRESS: "info",
  IN_REVIEW: "warning",
  DONE: "success",
};

const statusLabel: Record<string, string> = {
  PLANNED: "Planned",
  ACTIVE: "Active",
  COMPLETED: "Completed",
  ARCHIVED: "Archived",
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  IN_REVIEW: "In Review",
  DONE: "Done",
};

const priorityVariant: Record<string, "default" | "warning" | "danger"> = {
  LOW: "default",
  MEDIUM: "default",
  HIGH: "warning",
  CRITICAL: "danger",
};

const sprintStatusVariant: Record<string, "default" | "info" | "success"> = {
  PLANNED: "default",
  ACTIVE: "info",
  COMPLETED: "success",
};

function ProgressBar({ value, className }: { value: number; className?: string }) {
  const color =
    value === 100 ? "bg-green-500" : value >= 60 ? "bg-primary" : value >= 30 ? "bg-yellow-500" : "bg-red-400";
  return (
    <div className={cn("h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden", className)}>
      <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${value}%` }} />
    </div>
  );
}

type SprintWithTasks = ProjectDetail["sprints"][number];

function SprintSection({ sprint }: { sprint: SprintWithTasks }) {
  const [open, setOpen] = useState(sprint.status === "ACTIVE");

  const tasks = sprint.tasks ?? [];
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "DONE").length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-4 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          {open ? (
            <ChevronDown size={16} className="text-slate-400 shrink-0" />
          ) : (
            <ChevronRight size={16} className="text-slate-400 shrink-0" />
          )}
          <div className="min-w-0 text-left">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                Sprint {sprint.sprintNumber}
              </span>
              <span className="text-sm text-slate-500 dark:text-slate-400 truncate">{sprint.name}</span>
              <Badge variant={sprintStatusVariant[sprint.status]} className="text-xs">
                {sprint.status}
              </Badge>
            </div>
            {sprint.goal && (
              <p className="text-xs text-slate-400 mt-0.5 truncate">{sprint.goal}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 ml-4 shrink-0">
          <div className="hidden sm:flex items-center gap-2 w-28">
            <ProgressBar value={pct} className="flex-1 h-1.5" />
            <span className="text-xs text-slate-500 w-8">{pct}%</span>
          </div>
          <span className="text-xs text-slate-400">
            {done}/{total}
          </span>
        </div>
      </button>

      {open && (
        <div className="border-t border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-800 bg-slate-50 dark:bg-slate-800/30">
          {tasks.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">No tasks in this sprint</p>
          ) : (
            tasks.map((task) => (
              <Link
                key={task.id}
                href={`/dashboard/tasks/${task.id}`}
                className="flex items-center gap-3 px-5 py-3 hover:bg-white dark:hover:bg-slate-800 transition-colors group"
              >
                <div
                  className={cn(
                    "h-2 w-2 rounded-full shrink-0",
                    task.status === "DONE"
                      ? "bg-green-500"
                      : task.status === "IN_REVIEW"
                      ? "bg-yellow-500"
                      : task.status === "IN_PROGRESS"
                      ? "bg-blue-500"
                      : "bg-slate-300"
                  )}
                />
                <p className="flex-1 text-sm text-slate-800 dark:text-slate-200 group-hover:text-primary transition-colors truncate">
                  {task.title}
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge
                    variant={priorityVariant[task.priority as Priority]}
                    className="text-xs hidden sm:inline-flex"
                  >
                    {task.priority}
                  </Badge>
                  <Badge variant={statusVariant[task.status as TaskStatus]} className="text-xs">
                    {statusLabel[task.status]}
                  </Badge>
                  {task.assignee && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-[10px] font-semibold shrink-0">
                      {getInitials(task.assignee.name)}
                    </span>
                  )}
                </div>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    projectService
      .getById(id)
      .then(setProject)
      .catch(() => toast.error("Failed to load project"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-slate-100 dark:bg-slate-700 rounded w-1/3 animate-pulse" />
        <div className="h-24 bg-slate-100 dark:bg-slate-700 rounded-xl animate-pulse" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-slate-100 dark:bg-slate-700 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!project) return <p className="text-slate-400">Project not found.</p>;

  const allTasks = project.sprints.flatMap((s) => s.tasks ?? []);
  const totalTasks = allTasks.length;
  const doneTasks = allTasks.filter((t) => t.status === "DONE").length;
  const overallPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const sortedSprints = [...project.sprints].sort((a, b) => a.sprintNumber - b.sprintNumber);

  return (
    <div className="space-y-6">
      {/* Back */}
      <Link
        href="/dashboard/projects"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-primary transition-colors"
      >
        <ArrowLeft size={14} />
        My Projects
      </Link>

      {/* Project Header */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">{project.name}</h1>
              <Badge variant={statusVariant[project.status]} className="text-xs">
                {statusLabel[project.status]}
              </Badge>
            </div>
            {project.client && (
              <p className="text-sm text-slate-500 mt-1">{project.client}</p>
            )}
            {project.description && (
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">{project.description}</p>
            )}
          </div>
        </div>

        {/* Meta */}
        <div className="flex flex-wrap gap-4 text-xs text-slate-500 mb-4">
          {project.startDate && (
            <span className="flex items-center gap-1">
              <Calendar size={12} />
              {new Date(project.startDate).toLocaleDateString()} –{" "}
              {project.endDate ? new Date(project.endDate).toLocaleDateString() : "ongoing"}
            </span>
          )}
          {project.budget != null && (
            <span className="flex items-center gap-1">
              <DollarSign size={12} />
              {project.budget.toLocaleString()}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Users size={12} />
            {project._count.members} member{project._count.members !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Overall progress */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-slate-500">
            <span>Overall Progress</span>
            <span className="font-medium">
              {doneTasks}/{totalTasks} tasks · {overallPct}%
            </span>
          </div>
          <ProgressBar value={overallPct} />
        </div>
      </div>

      {/* Sprints */}
      <div>
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
          Sprints ({project.sprints.length})
        </h2>
        {sortedSprints.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">No sprints yet</p>
        ) : (
          <div className="space-y-3">
            {sortedSprints.map((sprint) => (
              <SprintSection key={sprint.id} sprint={sprint} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

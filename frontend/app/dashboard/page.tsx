"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { CheckSquare, Clock, TrendingUp, AlertTriangle, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/src/store";
import { taskService } from "@/src/services/task.service";
import { projectService } from "@/src/services/project.service";
import type { TaskListItem, ProjectWithStats } from "@/src/types";

const statusVariant: Record<string, "default" | "info" | "warning" | "success" | "danger"> = {
  TODO: "default",
  IN_PROGRESS: "info",
  IN_REVIEW: "warning",
  DONE: "success",
};

const statusLabel: Record<string, string> = {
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

function ProgressBar({ value }: { value: number }) {
  const color = value === 100 ? "bg-green-500" : "bg-primary";
  return (
    <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
    </div>
  );
}

export default function UserDashboardPage() {
  const { user } = useAuthStore();
  const [tasks, setTasks] = useState<TaskListItem[]>([]);
  const [projects, setProjects] = useState<ProjectWithStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      taskService.list({ assigneeId: user.id }),
      projectService.listMy(),
    ])
      .then(([t, p]) => {
        setTasks(t);
        setProjects(p.slice(0, 4));
      })
      .finally(() => setLoading(false));
  }, [user]);

  const activeTasks = tasks.filter((t) => t.status !== "DONE");
  const inProgress = tasks.filter((t) => t.status === "IN_PROGRESS").length;
  const inReview = tasks.filter((t) => t.status === "IN_REVIEW").length;
  const overdue = tasks.filter(
    (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "DONE"
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Welcome back, {user?.name?.split(" ")[0]}!
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Here&apos;s a snapshot of your work today.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "My Tasks",
            value: loading ? "—" : activeTasks.length,
            icon: CheckSquare,
            color: "text-blue-600",
            bg: "bg-blue-50 dark:bg-blue-900/20",
          },
          {
            label: "In Progress",
            value: loading ? "—" : inProgress,
            icon: TrendingUp,
            color: "text-orange-600",
            bg: "bg-orange-50 dark:bg-orange-900/20",
          },
          {
            label: "In Review",
            value: loading ? "—" : inReview,
            icon: Clock,
            color: "text-purple-600",
            bg: "bg-purple-50 dark:bg-purple-900/20",
          },
          {
            label: "Overdue",
            value: loading ? "—" : overdue,
            icon: AlertTriangle,
            color: overdue > 0 ? "text-red-600" : "text-green-600",
            bg:
              overdue > 0
                ? "bg-red-50 dark:bg-red-900/20"
                : "bg-green-50 dark:bg-green-900/20",
          },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label}>
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{value}</p>
                </div>
                <div className={`${bg} p-2.5 rounded-xl`}>
                  <Icon className={color} size={18} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My tasks */}
        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold">My Tasks</CardTitle>
            <Link
              href="/dashboard/tasks"
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              View all <ArrowRight size={12} />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="px-6 py-3 animate-pulse">
                    <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : activeTasks.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">No active tasks</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {activeTasks.slice(0, 5).map((task) => (
                  <Link
                    key={task.id}
                    href={`/dashboard/tasks/${task.id}`}
                    className="block px-6 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-slate-900 dark:text-white line-clamp-1">
                        {task.title}
                      </p>
                      <Badge variant={priorityVariant[task.priority]} className="shrink-0 text-xs">
                        {task.priority}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between mt-1.5">
                      <p className="text-xs text-slate-400">
                        {task.sprint?.project?.name ?? "No project"}
                        {task.dueDate && (
                          <> · Due {new Date(task.dueDate).toLocaleDateString()}</>
                        )}
                      </p>
                      <Badge variant={statusVariant[task.status]} className="text-xs">
                        {statusLabel[task.status]}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* My projects */}
        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold">My Projects</CardTitle>
            <Link
              href="/dashboard/projects"
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              View all <ArrowRight size={12} />
            </Link>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded w-1/2 mb-2" />
                    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded w-full" />
                  </div>
                ))}
              </div>
            ) : projects.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">Not a member of any project yet</p>
            ) : (
              projects.map((p) => {
                const pct =
                  p.totalTasks > 0 ? Math.round((p.completedTasks / p.totalTasks) * 100) : 0;
                return (
                  <Link key={p.id} href={`/dashboard/projects/${p.id}`} className="block group">
                    <div className="flex justify-between items-center mb-1.5">
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-primary transition-colors truncate">
                        {p.name}
                      </p>
                      <span className="text-xs text-slate-400 ml-2 shrink-0">{pct}%</span>
                    </div>
                    <ProgressBar value={pct} />
                    <p className="text-xs text-slate-400 mt-1">
                      {p.completedTasks}/{p.totalTasks} tasks done
                    </p>
                  </Link>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

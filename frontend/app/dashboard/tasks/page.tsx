"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { CheckSquare, Calendar, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/src/store";
import { taskService } from "@/src/services/task.service";
import type { TaskListItem } from "@/src/types";
import { cn } from "@/lib/utils";

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "IN_REVIEW", label: "In Review" },
  { value: "DONE", label: "Done" },
];

const statusVariant: Record<string, "default" | "info" | "warning" | "success"> = {
  TODO: "default",
  IN_PROGRESS: "info",
  IN_REVIEW: "warning",
  DONE: "success",
};

const priorityVariant: Record<string, "default" | "warning" | "danger"> = {
  LOW: "default",
  MEDIUM: "default",
  HIGH: "warning",
  CRITICAL: "danger",
};

export default function MyTasksPage() {
  const { user } = useAuthStore();
  const [tasks, setTasks] = useState<TaskListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    taskService
      .list({ assigneeId: user.id, status: statusFilter || undefined })
      .then(setTasks)
      .catch(() => toast.error("Failed to load tasks"))
      .finally(() => setLoading(false));
  }, [user, statusFilter]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Tasks</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          All tasks assigned to you.
        </p>
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 border-b border-slate-200 dark:border-slate-700">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px",
              statusFilter === tab.value
                ? "border-primary text-primary"
                : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 bg-slate-100 dark:bg-slate-700 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <CheckSquare size={40} className="mx-auto mb-3 opacity-40" />
          <p className="text-sm">No tasks {statusFilter ? `with status "${statusFilter}"` : "assigned to you"}.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => (
            <Link
              key={task.id}
              href={`/dashboard/tasks/${task.id}`}
              className="block bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-3.5 hover:border-primary/50 hover:shadow-sm transition-all group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-white group-hover:text-primary transition-colors truncate">
                    {task.title}
                  </p>
                  <div className="flex items-center flex-wrap gap-2 mt-1.5 text-xs text-slate-400">
                    {task.sprint?.project && (
                      <span>{task.sprint.project.name}</span>
                    )}
                    {task.sprint && (
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                    )}
                    {task.sprint && (
                      <span>Sprint {task.sprint.sprintNumber}: {task.sprint.name}</span>
                    )}
                    {task.dueDate && (
                      <>
                        <span className="text-slate-300 dark:text-slate-600">·</span>
                        <span className="flex items-center gap-1">
                          <Calendar size={10} />
                          {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={priorityVariant[task.priority]} className="text-xs hidden sm:inline-flex">
                    {task.priority}
                  </Badge>
                  <Badge variant={statusVariant[task.status]} className="text-xs">
                    {task.status.replace("_", " ")}
                  </Badge>
                  <ArrowRight size={14} className="text-slate-300 group-hover:text-primary transition-colors" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

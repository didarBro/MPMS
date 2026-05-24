"use client";

import { CheckSquare, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { TaskListItem, TaskStatus, Priority } from "@/src/types";

const statusVariant: Record<TaskStatus, "default" | "info" | "warning" | "success"> = {
  TODO: "default",
  IN_PROGRESS: "info",
  IN_REVIEW: "warning",
  DONE: "success",
};

const statusLabel: Record<TaskStatus, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  IN_REVIEW: "In Review",
  DONE: "Done",
};

const priorityVariant: Record<Priority, "default" | "warning" | "danger"> = {
  LOW: "default",
  MEDIUM: "default",
  HIGH: "warning",
  CRITICAL: "danger",
};

function fmt(d?: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

interface TaskTableProps {
  tasks: TaskListItem[];
  onEdit: (taskId: string) => void;
  onDelete: (taskId: string) => void;
}

export default function TaskTable({ tasks, onEdit, onDelete }: TaskTableProps) {
  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <CheckSquare size={36} className="text-slate-300 dark:text-slate-600 mb-3" />
        <p className="text-slate-500 font-medium">No tasks found</p>
        <p className="text-sm text-slate-400 mt-1">Adjust your filters or create a new task</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700">
            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide w-24">Status</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide w-24">Priority</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Title</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide hidden md:table-cell">Sprint</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide hidden sm:table-cell">Assignee</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide hidden lg:table-cell w-16">Est.</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide hidden lg:table-cell w-24">Due</th>
            <th className="text-right px-4 py-3 w-20" />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {tasks.map((task) => (
            <tr key={task.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
              <td className="px-4 py-3">
                <Badge variant={statusVariant[task.status]} className="text-xs whitespace-nowrap">
                  {statusLabel[task.status]}
                </Badge>
              </td>
              <td className="px-4 py-3">
                <Badge variant={priorityVariant[task.priority]} className="text-xs">
                  {task.priority}
                </Badge>
              </td>
              <td className="px-4 py-3">
                <button
                  onClick={() => onEdit(task.id)}
                  className="text-left font-medium text-slate-900 dark:text-white hover:text-primary transition-colors line-clamp-1 max-w-xs"
                >
                  {task.title}
                </button>
                {(task._count.subtasks > 0 || task._count.attachments > 0) && (
                  <div className="flex gap-3 mt-0.5">
                    {task._count.subtasks > 0 && (
                      <span className="text-xs text-slate-400">↳ {task._count.subtasks} subtask{task._count.subtasks !== 1 ? "s" : ""}</span>
                    )}
                    {task._count.attachments > 0 && (
                      <span className="text-xs text-slate-400">📎 {task._count.attachments}</span>
                    )}
                  </div>
                )}
              </td>
              <td className="px-4 py-3 hidden md:table-cell">
                {task.sprint ? (
                  <span className="text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-medium">{task.sprint.project.name}</span>
                    <span className="text-slate-400"> · #{task.sprint.sprintNumber}</span>
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">—</span>
                )}
              </td>
              <td className="px-4 py-3 hidden sm:table-cell">
                {task.assignee ? (
                  <span className="text-xs text-slate-700 dark:text-slate-300">{task.assignee.name}</span>
                ) : (
                  <span className="text-xs text-slate-400">Unassigned</span>
                )}
              </td>
              <td className="px-4 py-3 hidden lg:table-cell text-xs text-slate-500">
                {task.estimate != null ? `${task.estimate}h` : "—"}
              </td>
              <td className="px-4 py-3 hidden lg:table-cell text-xs text-slate-500">
                {fmt(task.dueDate)}
              </td>
              <td className="px-4 py-3 text-right">
                <div className="flex items-center justify-end gap-1">
                  <button
                    onClick={() => onEdit(task.id)}
                    className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    title="Edit task"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("Delete this task?")) onDelete(task.id);
                    }}
                    className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-600"
                    title="Delete task"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

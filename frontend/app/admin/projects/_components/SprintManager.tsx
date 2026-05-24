"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Save,
  X,
  CheckCircle2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { sprintService, type CreateSprintPayload } from "@/src/services/sprint.service";
import type { SprintWithStats, SprintStatus, TaskStatus, Priority, Task } from "@/src/types";
import { getInitials } from "@/src/utils/helpers";

// ─── badge maps ─────────────────────────────────────────────────────────────
const sprintStatusVariant: Record<SprintStatus, "default" | "info" | "success"> = {
  PLANNED: "default",
  ACTIVE: "info",
  COMPLETED: "success",
};

const taskStatusVariant: Record<TaskStatus, "default" | "info" | "warning" | "success"> = {
  TODO: "default",
  IN_PROGRESS: "info",
  IN_REVIEW: "warning",
  DONE: "success",
};

const taskStatusLabel: Record<TaskStatus, string> = {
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
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function toDateInput(d?: string | null) {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

// ─── Inline form (used for both create and edit) ─────────────────────────────
interface SprintFormValues {
  name: string;
  goal: string;
  status: SprintStatus;
  startDate: string;
  endDate: string;
}

function SprintForm({
  initial,
  onSave,
  onCancel,
  saving,
  sprintNumber,
}: {
  initial: SprintFormValues;
  onSave: (v: SprintFormValues) => void;
  onCancel: () => void;
  saving: boolean;
  sprintNumber?: number;
}) {
  const [v, setV] = useState<SprintFormValues>(initial);
  const set = (patch: Partial<SprintFormValues>) => setV((prev) => ({ ...prev, ...patch }));

  return (
    <div className="px-5 py-4 bg-slate-50/60 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 space-y-3">
      {sprintNumber !== undefined && (
        <p className="text-xs font-semibold text-primary">Sprint #{sprintNumber}</p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1 sm:col-span-2">
          <Label className="text-xs">Sprint name *</Label>
          <Input
            value={v.name}
            placeholder={`Sprint ${sprintNumber ?? "N"} – e.g. Foundation`}
            onChange={(e) => set({ name: e.target.value })}
            disabled={saving}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Status</Label>
          <select
            value={v.status}
            onChange={(e) => set({ status: e.target.value as SprintStatus })}
            disabled={saving}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="PLANNED">Planned</option>
            <option value="ACTIVE">Active</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Sprint goal</Label>
          <Input
            value={v.goal}
            placeholder="What should this sprint achieve?"
            onChange={(e) => set({ goal: e.target.value })}
            disabled={saving}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Start date</Label>
          <Input
            type="date"
            value={v.startDate}
            onChange={(e) => set({ startDate: e.target.value })}
            disabled={saving}
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">End date</Label>
          <Input
            type="date"
            value={v.endDate}
            onChange={(e) => set({ endDate: e.target.value })}
            disabled={saving}
          />
        </div>
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={() => onSave(v)} disabled={saving || !v.name.trim()}>
          <Save size={13} className="mr-1" />
          {saving ? "Saving…" : "Save sprint"}
        </Button>
        <Button size="sm" variant="ghost" onClick={onCancel} disabled={saving}>
          <X size={13} className="mr-1" />
          Cancel
        </Button>
      </div>
    </div>
  );
}

// ─── Task list inside an expanded sprint ────────────────────────────────────
type SprintTask = Task & {
  assignee?: { id: string; name: string; avatar?: string | null } | null;
};

function TaskRow({ task }: { task: SprintTask }) {
  return (
    <div className="flex items-center gap-3 px-12 py-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm truncate ${
            task.status === "DONE"
              ? "line-through text-slate-400"
              : "text-slate-800 dark:text-slate-200"
          }`}
        >
          {task.title}
        </p>
        {task.dueDate && (
          <p className="text-xs text-slate-400 mt-0.5">Due {fmt(task.dueDate)}</p>
        )}
      </div>
      {task.assignee && (
        <span
          title={task.assignee.name}
          className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-semibold shrink-0"
        >
          {getInitials(task.assignee.name)}
        </span>
      )}
      <Badge variant={priorityVariant[task.priority]} className="shrink-0">
        {task.priority}
      </Badge>
      <Badge variant={taskStatusVariant[task.status]} className="shrink-0 hidden sm:inline-flex">
        {taskStatusLabel[task.status]}
      </Badge>
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────
interface SprintManagerProps {
  projectId: string;
  initialSprints: SprintWithStats[];
}

type ExtendedSprint = SprintWithStats & {
  tasks: SprintTask[];
};

export default function SprintManager({ projectId, initialSprints }: SprintManagerProps) {
  const [sprints, setSprints] = useState<ExtendedSprint[]>(
    initialSprints as ExtendedSprint[]
  );
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(initialSprints.filter((s) => s.status === "ACTIVE").map((s) => s.id))
  );
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);

  const toggleExpand = (id: string) =>
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  // ── Create ─────────────────────────────────────────────────────────────────
  const handleCreate = async (v: SprintFormValues) => {
    setSaving(true);
    try {
      const payload: CreateSprintPayload = {
        name: v.name,
        goal: v.goal || undefined,
        status: v.status,
        startDate: v.startDate || undefined,
        endDate: v.endDate || undefined,
      };
      const created = await sprintService.create(projectId, payload);
      setSprints((prev) => [
        ...prev,
        { ...created, tasks: [], _count: { tasks: 0 } } as ExtendedSprint,
      ]);
      setShowCreateForm(false);
      toast.success(`Sprint #${created.sprintNumber} created`);
    } catch {
      toast.error("Failed to create sprint");
    } finally {
      setSaving(false);
    }
  };

  // ── Update ─────────────────────────────────────────────────────────────────
  const handleUpdate = async (id: string, v: SprintFormValues) => {
    setSaving(true);
    try {
      const updated = await sprintService.update(id, {
        name: v.name,
        goal: v.goal || undefined,
        status: v.status,
        startDate: v.startDate || undefined,
        endDate: v.endDate || undefined,
      });
      setSprints((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...updated } : s))
      );
      setEditingId(null);
      toast.success("Sprint updated");
    } catch {
      toast.error("Failed to update sprint");
    } finally {
      setSaving(false);
    }
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? All tasks in this sprint will also be deleted.`)) return;
    setDeletingId(id);
    try {
      await sprintService.remove(id);
      setSprints((prev) => prev.filter((s) => s.id !== id));
      toast.success("Sprint deleted");
    } catch {
      toast.error("Failed to delete sprint");
    } finally {
      setDeletingId(null);
    }
  };

  // ── Reorder ────────────────────────────────────────────────────────────────
  const move = async (index: number, direction: "up" | "down") => {
    const newList = [...sprints];
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= newList.length) return;
    [newList[index], newList[swapIndex]] = [newList[swapIndex]!, newList[index]!];
    setSprints(newList);
    setReordering(true);
    try {
      await sprintService.reorder(
        projectId,
        newList.map((s) => s.id)
      );
    } catch {
      toast.error("Failed to save order");
      setSprints(sprints); // revert
    } finally {
      setReordering(false);
    }
  };

  const nextSprintNumber = sprints.length + 1;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">
            Sprints &amp; Tasks ({sprints.length})
          </CardTitle>
          <Button
            size="sm"
            onClick={() => {
              setShowCreateForm((v) => !v);
              setEditingId(null);
            }}
          >
            <Plus size={14} className="mr-1" />
            Add Sprint
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {/* Create form */}
        {showCreateForm && (
          <SprintForm
            initial={{ name: "", goal: "", status: "PLANNED", startDate: "", endDate: "" }}
            onSave={handleCreate}
            onCancel={() => setShowCreateForm(false)}
            saving={saving}
            sprintNumber={nextSprintNumber}
          />
        )}

        {sprints.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-400">
            No sprints yet. Click &ldquo;Add Sprint&rdquo; to create the first one.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {sprints.map((sprint, index) => {
              const isExpanded = expandedIds.has(sprint.id);
              const isEditing = editingId === sprint.id;
              const doneCount = sprint.tasks.filter((t) => t.status === "DONE").length;
              const totalCount = sprint.tasks.length;

              return (
                <div key={sprint.id}>
                  {/* Edit form */}
                  {isEditing && (
                    <SprintForm
                      initial={{
                        name: sprint.name,
                        goal: sprint.goal ?? "",
                        status: sprint.status,
                        startDate: toDateInput(sprint.startDate),
                        endDate: toDateInput(sprint.endDate),
                      }}
                      onSave={(v) => handleUpdate(sprint.id, v)}
                      onCancel={() => setEditingId(null)}
                      saving={saving}
                    />
                  )}

                  {/* Sprint header row */}
                  <div className="flex items-center gap-2 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    {/* Reorder buttons */}
                    <div className="flex flex-col gap-0.5 shrink-0">
                      <button
                        disabled={index === 0 || reordering}
                        onClick={() => move(index, "up")}
                        className="p-0.5 rounded text-slate-300 hover:text-slate-600 disabled:opacity-20 disabled:cursor-default"
                        title="Move up"
                      >
                        <ChevronUp size={14} />
                      </button>
                      <button
                        disabled={index === sprints.length - 1 || reordering}
                        onClick={() => move(index, "down")}
                        className="p-0.5 rounded text-slate-300 hover:text-slate-600 disabled:opacity-20 disabled:cursor-default"
                        title="Move down"
                      >
                        <ChevronDown size={14} />
                      </button>
                    </div>

                    {/* Sprint number */}
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0">
                      {sprint.sprintNumber}
                    </span>

                    {/* Expand toggle */}
                    <button
                      className="flex-1 flex items-center gap-2 text-left min-w-0"
                      onClick={() => toggleExpand(sprint.id)}
                    >
                      {isExpanded ? (
                        <ChevronDown size={14} className="text-slate-400 shrink-0" />
                      ) : (
                        <ChevronRight size={14} className="text-slate-400 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate block">
                          {sprint.name}
                        </span>
                        <span className="text-xs text-slate-400">
                          {fmt(sprint.startDate)} → {fmt(sprint.endDate)}
                        </span>
                      </div>
                    </button>

                    {/* Task count */}
                    <span className="text-xs text-slate-400 shrink-0 hidden sm:flex items-center gap-1">
                      <CheckCircle2 size={11} className="text-green-500" />
                      {doneCount}/{totalCount}
                    </span>

                    <Badge variant={sprintStatusVariant[sprint.status]} className="shrink-0">
                      {sprint.status}
                    </Badge>

                    {/* Actions */}
                    <button
                      className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 shrink-0"
                      onClick={() => {
                        setEditingId(editingId === sprint.id ? null : sprint.id);
                        setShowCreateForm(false);
                      }}
                      title="Edit sprint"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      disabled={deletingId === sprint.id}
                      className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 disabled:opacity-40 shrink-0"
                      onClick={() => handleDelete(sprint.id, sprint.name)}
                      title="Delete sprint"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  {/* Expanded task list */}
                  {isExpanded && (
                    <div className="bg-slate-50/40 dark:bg-slate-800/20">
                      {sprint.goal && (
                        <p className="px-12 py-2 text-xs text-slate-400 italic border-b border-slate-100 dark:border-slate-800">
                          Goal: {sprint.goal}
                        </p>
                      )}
                      {sprint.tasks.length === 0 ? (
                        <p className="px-12 py-4 text-xs text-slate-400">
                          No tasks yet in this sprint.
                        </p>
                      ) : (
                        sprint.tasks.map((task) => <TaskRow key={task.id} task={task} />)
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

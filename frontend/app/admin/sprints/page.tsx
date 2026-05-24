"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import {
  Zap,
  Calendar,
  CheckCircle2,
  CircleDot,
  FolderKanban,
  Pencil,
  Trash2,
  X,
  Save,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { sprintService } from "@/src/services/sprint.service";
import { projectService } from "@/src/services/project.service";
import type { SprintListItem, SprintStatus, ProjectWithStats } from "@/src/types";

const STATUS_OPTIONS = [
  { value: "", label: "All Statuses" },
  { value: "PLANNED", label: "Planned" },
  { value: "ACTIVE", label: "Active" },
  { value: "COMPLETED", label: "Completed" },
];

const statusVariant: Record<SprintStatus, "default" | "info" | "success"> = {
  PLANNED: "default",
  ACTIVE: "info",
  COMPLETED: "success",
};

function fmt(d?: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

interface EditState {
  id: string;
  name: string;
  goal: string;
  status: SprintStatus;
  startDate: string;
  endDate: string;
}

function toDateInput(d?: string | null) {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

export default function SprintsPage() {
  const [sprints, setSprints] = useState<SprintListItem[]>([]);
  const [projects, setProjects] = useState<ProjectWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [projectFilter, setProjectFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [editState, setEditState] = useState<EditState | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchSprints = useCallback(async () => {
    setLoading(true);
    try {
      const data = await sprintService.listAll({
        projectId: projectFilter || undefined,
        status: statusFilter || undefined,
      });
      setSprints(data);
    } catch {
      toast.error("Failed to load sprints");
    } finally {
      setLoading(false);
    }
  }, [projectFilter, statusFilter]);

  useEffect(() => {
    projectService.list().then(setProjects).catch(() => null);
  }, []);

  useEffect(() => {
    fetchSprints();
  }, [fetchSprints]);

  const startEdit = (s: SprintListItem) => {
    setEditState({
      id: s.id,
      name: s.name,
      goal: s.goal ?? "",
      status: s.status,
      startDate: toDateInput(s.startDate),
      endDate: toDateInput(s.endDate),
    });
  };

  const cancelEdit = () => setEditState(null);

  const saveEdit = async () => {
    if (!editState) return;
    setSaving(true);
    try {
      await sprintService.update(editState.id, {
        name: editState.name,
        goal: editState.goal || undefined,
        status: editState.status,
        startDate: editState.startDate || undefined,
        endDate: editState.endDate || undefined,
      });
      toast.success("Sprint updated");
      setEditState(null);
      fetchSprints();
    } catch {
      toast.error("Failed to update sprint");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? All tasks in this sprint will also be deleted.`)) return;
    setDeletingId(id);
    try {
      await sprintService.remove(id);
      toast.success("Sprint deleted");
      setSprints((prev) => prev.filter((s) => s.id !== id));
    } catch {
      toast.error("Failed to delete sprint");
    } finally {
      setDeletingId(null);
    }
  };

  // Group sprints by project
  const grouped = sprints.reduce<Record<string, SprintListItem[]>>((acc, s) => {
    const key = s.project.id;
    if (!acc[key]) acc[key] = [];
    acc[key]!.push(s);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Sprints</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          {sprints.length} sprint{sprints.length !== 1 ? "s" : ""} across all projects
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <option value="">All Projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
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
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : sprints.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Zap size={36} className="text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-slate-500 font-medium">No sprints found</p>
          <p className="text-sm text-slate-400 mt-1">Adjust your filters or add sprints from a project page</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([, projectSprints]) => {
            const proj = projectSprints[0]!.project;
            return (
              <Card key={proj.id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-600 dark:text-slate-400">
                    <FolderKanban size={14} />
                    {proj.name}
                    {proj.client && (
                      <span className="font-normal text-slate-400">· {proj.client}</span>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {projectSprints.map((sprint) => {
                      const isEditing = editState?.id === sprint.id;
                      const done = sprint._count.tasks;

                      if (isEditing) {
                        return (
                          <div key={sprint.id} className="px-5 py-4 bg-slate-50/60 dark:bg-slate-800/40 space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <Label className="text-xs">Name</Label>
                                <Input
                                  value={editState.name}
                                  onChange={(e) => setEditState((s) => s && { ...s, name: e.target.value })}
                                  disabled={saving}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Status</Label>
                                <select
                                  value={editState.status}
                                  onChange={(e) =>
                                    setEditState((s) =>
                                      s && { ...s, status: e.target.value as SprintStatus }
                                    )
                                  }
                                  disabled={saving}
                                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                >
                                  <option value="PLANNED">Planned</option>
                                  <option value="ACTIVE">Active</option>
                                  <option value="COMPLETED">Completed</option>
                                </select>
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Start date</Label>
                                <Input
                                  type="date"
                                  value={editState.startDate}
                                  onChange={(e) => setEditState((s) => s && { ...s, startDate: e.target.value })}
                                  disabled={saving}
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">End date</Label>
                                <Input
                                  type="date"
                                  value={editState.endDate}
                                  onChange={(e) => setEditState((s) => s && { ...s, endDate: e.target.value })}
                                  disabled={saving}
                                />
                              </div>
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">Sprint goal</Label>
                              <Input
                                value={editState.goal}
                                placeholder="What should this sprint achieve?"
                                onChange={(e) => setEditState((s) => s && { ...s, goal: e.target.value })}
                                disabled={saving}
                              />
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" onClick={saveEdit} disabled={saving}>
                                <Save size={13} className="mr-1" />
                                {saving ? "Saving…" : "Save"}
                              </Button>
                              <Button size="sm" variant="ghost" onClick={cancelEdit} disabled={saving}>
                                <X size={13} className="mr-1" />
                                Cancel
                              </Button>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={sprint.id}
                          className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                        >
                          {/* Sprint number badge */}
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0">
                            {sprint.sprintNumber}
                          </span>

                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                              {sprint.name}
                            </p>
                            {sprint.goal && (
                              <p className="text-xs text-slate-400 truncate mt-0.5">{sprint.goal}</p>
                            )}
                          </div>

                          <div className="hidden sm:flex items-center gap-1 text-xs text-slate-400 shrink-0">
                            <Calendar size={11} />
                            {fmt(sprint.startDate)} → {fmt(sprint.endDate)}
                          </div>

                          <div className="hidden md:flex items-center gap-2 text-xs text-slate-400 shrink-0">
                            <span className="flex items-center gap-1">
                              <CircleDot size={11} className="text-blue-400" />
                              {done} tasks
                            </span>
                          </div>

                          <Badge variant={statusVariant[sprint.status]} className="shrink-0">
                            {sprint.status}
                          </Badge>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600"
                              onClick={() => startEdit(sprint)}
                              title="Edit sprint"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              disabled={deletingId === sprint.id}
                              className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-600 disabled:opacity-40"
                              onClick={() => handleDelete(sprint.id, sprint.name)}
                              title="Delete sprint"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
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

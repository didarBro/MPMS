"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { TaskFilters } from "@/src/services/task.service";

interface Option { id: string; name: string }
interface SprintOption { id: string; name: string; sprintNumber: number; projectId: string }

interface TaskFiltersProps {
  filters: TaskFilters;
  projects: Option[];
  sprints: SprintOption[];
  users: Option[];
  onChange: (filters: TaskFilters) => void;
}

export default function TaskFiltersBar({
  filters,
  projects,
  sprints,
  users,
  onChange,
}: TaskFiltersProps) {
  const visibleSprints = filters.projectId
    ? sprints.filter((s) => s.projectId === filters.projectId)
    : sprints;

  function set(key: keyof TaskFilters, value: string) {
    const next: TaskFilters = { ...filters, [key]: value || undefined };
    if (key === "projectId") next.sprintId = undefined;
    onChange(next);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <div className="relative flex-1 min-w-[160px] max-w-xs">
        <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        <Input
          value={filters.search ?? ""}
          onChange={(e) => set("search", e.target.value)}
          placeholder="Search tasks…"
          className="pl-8 h-9 text-sm"
        />
      </div>

      <select
        value={filters.projectId ?? ""}
        onChange={(e) => set("projectId", e.target.value)}
        className="h-9 rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        <option value="">All Projects</option>
        {projects.map((p) => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </select>

      <select
        value={filters.sprintId ?? ""}
        onChange={(e) => set("sprintId", e.target.value)}
        className="h-9 rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        <option value="">All Sprints</option>
        {visibleSprints.map((s) => (
          <option key={s.id} value={s.id}>#{s.sprintNumber} {s.name}</option>
        ))}
      </select>

      <select
        value={filters.assigneeId ?? ""}
        onChange={(e) => set("assigneeId", e.target.value)}
        className="h-9 rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        <option value="">All Assignees</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>{u.name}</option>
        ))}
      </select>

      <select
        value={filters.status ?? ""}
        onChange={(e) => set("status", e.target.value)}
        className="h-9 rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        <option value="">All Statuses</option>
        <option value="TODO">To Do</option>
        <option value="IN_PROGRESS">In Progress</option>
        <option value="IN_REVIEW">In Review</option>
        <option value="DONE">Done</option>
      </select>

      <select
        value={filters.priority ?? ""}
        onChange={(e) => set("priority", e.target.value)}
        className="h-9 rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        <option value="">All Priorities</option>
        <option value="LOW">Low</option>
        <option value="MEDIUM">Medium</option>
        <option value="HIGH">High</option>
        <option value="CRITICAL">Critical</option>
      </select>
    </div>
  );
}

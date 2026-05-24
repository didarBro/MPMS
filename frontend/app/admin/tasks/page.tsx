"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { Plus, List, KanbanSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { taskService, type TaskFilters } from "@/src/services/task.service";
import { projectService } from "@/src/services/project.service";
import { sprintService } from "@/src/services/sprint.service";
import { userService } from "@/src/services/user.service";
import { cn } from "@/lib/utils";
import type {
  TaskListItem,
  TaskDetail,
  TaskStatus,
  ProjectWithStats,
  SprintListItem,
} from "@/src/types";
import TaskFiltersBar from "./_components/TaskFilters";
import TaskTable from "./_components/TaskTable";
import KanbanBoard from "./_components/KanbanBoard";
import TaskDrawer from "./_components/TaskDrawer";

type DrawerUser = { id: string; name: string; email: string };
type DrawerSprint = { id: string; name: string; sprintNumber: number; projectName: string };

export default function TasksPage() {
  const [tasks, setTasks] = useState<TaskListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"table" | "kanban">("table");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [filters, setFilters] = useState<TaskFilters>({});

  const [users, setUsers] = useState<DrawerUser[]>([]);
  const [projects, setProjects] = useState<ProjectWithStats[]>([]);
  const [allSprints, setAllSprints] = useState<SprintListItem[]>([]);

  useEffect(() => {
    Promise.all([
      projectService.list(),
      sprintService.listAll(),
      userService.list(),
    ])
      .then(([p, s, u]) => {
        setProjects(p);
        setAllSprints(s);
        setUsers(u.map((usr) => ({ id: usr.id, name: usr.name, email: usr.email })));
      })
      .catch(() => null);
  }, []);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await taskService.list(filters);
      setTasks(data);
    } catch {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const drawerSprints: DrawerSprint[] = allSprints.map((s) => ({
    id: s.id,
    name: s.name,
    sprintNumber: s.sprintNumber,
    projectName: s.project.name,
  }));

  const sprintOptions = allSprints.map((s) => ({
    id: s.id,
    name: s.name,
    sprintNumber: s.sprintNumber,
    projectId: s.project.id,
  }));

  const openCreate = () => {
    setEditingTaskId(null);
    setDrawerOpen(true);
  };

  const openEdit = (taskId: string) => {
    setEditingTaskId(taskId);
    setDrawerOpen(true);
  };

  const handleSaved = (saved: TaskDetail) => {
    setTasks((prev) => {
      const idx = prev.findIndex((t) => t.id === saved.id);
      const asListItem: TaskListItem = {
        ...saved,
        sprint: saved.sprint ?? null,
        assignee: saved.assignee ?? null,
        _count: { subtasks: saved._count.subtasks, attachments: saved._count.attachments },
      };
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = asListItem;
        return updated;
      }
      return [asListItem, ...prev];
    });
    setDrawerOpen(false);
  };

  const handleDeleted = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleDeleteFromTable = async (id: string) => {
    try {
      await taskService.remove(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      toast.success("Task deleted");
    } catch {
      toast.error("Failed to delete task");
    }
  };

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)));
    try {
      await taskService.updateStatus(taskId, status);
    } catch {
      toast.error("Failed to update status");
      fetchTasks();
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tasks</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {tasks.length} task{tasks.length !== 1 ? "s" : ""} matching current filters
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus size={15} className="mr-1.5" />
          New Task
        </Button>
      </div>

      {/* Filter bar + view toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex-1">
          <TaskFiltersBar
            filters={filters}
            projects={projects.map((p) => ({ id: p.id, name: p.name }))}
            sprints={sprintOptions}
            users={users.map((u) => ({ id: u.id, name: u.name }))}
            onChange={setFilters}
          />
        </div>
        <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden shrink-0">
          <button
            onClick={() => setView("table")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors",
              view === "table"
                ? "bg-primary text-primary-foreground"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            )}
          >
            <List size={14} />
            List
          </button>
          <button
            onClick={() => setView("kanban")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors",
              view === "kanban"
                ? "bg-primary text-primary-foreground"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            )}
          >
            <KanbanSquare size={14} />
            Kanban
          </button>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-12 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : view === "table" ? (
        <TaskTable tasks={tasks} onEdit={openEdit} onDelete={handleDeleteFromTable} />
      ) : (
        <KanbanBoard tasks={tasks} onStatusChange={handleStatusChange} onEdit={openEdit} />
      )}

      <TaskDrawer
        open={drawerOpen}
        taskId={editingTaskId}
        users={users}
        sprints={drawerSprints}
        onClose={() => setDrawerOpen(false)}
        onSaved={handleSaved}
        onDeleted={handleDeleted}
      />
    </div>
  );
}

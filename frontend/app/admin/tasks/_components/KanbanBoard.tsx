"use client";

import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { TaskListItem, TaskStatus, Priority } from "@/src/types";

const COLUMNS: { id: TaskStatus; label: string; dotColor: string }[] = [
  { id: "TODO", label: "To Do", dotColor: "bg-slate-400" },
  { id: "IN_PROGRESS", label: "In Progress", dotColor: "bg-blue-400" },
  { id: "IN_REVIEW", label: "In Review", dotColor: "bg-yellow-400" },
  { id: "DONE", label: "Done", dotColor: "bg-green-400" },
];

const priorityVariant: Record<Priority, "default" | "warning" | "danger"> = {
  LOW: "default",
  MEDIUM: "default",
  HIGH: "warning",
  CRITICAL: "danger",
};

function fmt(d?: string | null) {
  if (!d) return null;
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

interface CardProps {
  task: TaskListItem;
  onEdit: (id: string) => void;
}

function DraggableCard({ task, onEdit }: CardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
  });
  const style = { transform: CSS.Translate.toString(transform) };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={cn(
        "bg-white dark:bg-slate-800 rounded-lg p-3 shadow-sm border border-slate-200 dark:border-slate-700 cursor-grab active:cursor-grabbing select-none transition-shadow",
        isDragging && "opacity-60 shadow-xl ring-2 ring-primary/40"
      )}
    >
      <div className="flex items-start justify-between gap-1.5 mb-1.5">
        <p className="text-sm font-medium text-slate-900 dark:text-white leading-snug line-clamp-2 flex-1">
          {task.title}
        </p>
        <Badge variant={priorityVariant[task.priority]} className="shrink-0 text-xs">
          {task.priority}
        </Badge>
      </div>

      {task.sprint && (
        <p className="text-xs text-slate-400 truncate mb-1">
          {task.sprint.project.name} · #{task.sprint.sprintNumber}
        </p>
      )}

      <div className="flex items-center justify-between mt-2">
        <div className="text-xs text-slate-400 space-x-1.5 truncate flex-1">
          {task.assignee && <span>{task.assignee.name}</span>}
          {fmt(task.dueDate) && (
            <span className="text-slate-300 dark:text-slate-600">·</span>
          )}
          {fmt(task.dueDate) && <span>{fmt(task.dueDate)}</span>}
        </div>
        <button
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); onEdit(task.id); }}
          className="text-xs text-primary hover:underline shrink-0 ml-2"
        >
          Edit
        </button>
      </div>

      {(task._count.subtasks > 0 || task._count.attachments > 0) && (
        <div className="flex gap-2 mt-1.5 text-xs text-slate-400">
          {task._count.subtasks > 0 && <span>↳ {task._count.subtasks} sub</span>}
          {task._count.attachments > 0 && <span>📎 {task._count.attachments}</span>}
        </div>
      )}
    </div>
  );
}

interface ColumnProps {
  col: typeof COLUMNS[0];
  tasks: TaskListItem[];
  onEdit: (id: string) => void;
}

function DroppableColumn({ col, tasks, onEdit }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: col.id });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex flex-col min-h-[400px] rounded-xl p-3 transition-colors",
        isOver
          ? "bg-primary/5 ring-2 ring-primary/20"
          : "bg-slate-100 dark:bg-slate-800/40"
      )}
    >
      <div className="flex items-center gap-2 mb-3 px-1">
        <span className={cn("h-2.5 w-2.5 rounded-full shrink-0", col.dotColor)} />
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex-1">
          {col.label}
        </span>
        <span className="text-xs text-slate-400 bg-slate-200 dark:bg-slate-700 rounded-full px-1.5 py-0.5 font-medium">
          {tasks.length}
        </span>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto">
        {tasks.map((task) => (
          <DraggableCard key={task.id} task={task} onEdit={onEdit} />
        ))}
        {tasks.length === 0 && (
          <p className="text-xs text-slate-400 text-center py-6 select-none">
            Drop tasks here
          </p>
        )}
      </div>
    </div>
  );
}

interface KanbanBoardProps {
  tasks: TaskListItem[];
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onEdit: (taskId: string) => void;
}

export default function KanbanBoard({ tasks, onStatusChange, onEdit }: KanbanBoardProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const byStatus = COLUMNS.reduce<Record<TaskStatus, TaskListItem[]>>(
    (acc, col) => {
      acc[col.id] = tasks.filter((t) => t.status === col.id);
      return acc;
    },
    {} as Record<TaskStatus, TaskListItem[]>
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const newStatus = String(over.id) as TaskStatus;
    const task = tasks.find((t) => t.id === String(active.id));
    if (!task || task.status === newStatus) return;
    onStatusChange(String(active.id), newStatus);
  };

  return (
    <DndContext
      sensors={sensors}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {COLUMNS.map((col) => (
          <DroppableColumn
            key={col.id}
            col={col}
            tasks={byStatus[col.id]}
            onEdit={onEdit}
          />
        ))}
      </div>
    </DndContext>
  );
}

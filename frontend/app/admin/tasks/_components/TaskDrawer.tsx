"use client";

import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import {
  X, Save, Plus, Trash2, Paperclip, FileText, Image as ImageIcon,
  CheckSquare, Square, ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { taskService, attachmentUrl } from "@/src/services/task.service";
import type { TaskDetail, TaskListItem, TaskStatus, Priority, Attachment } from "@/src/types";

interface DrawerUser { id: string; name: string; email: string; }
interface DrawerSprint { id: string; name: string; sprintNumber: number; projectName: string; }

interface TaskDrawerProps {
  open: boolean;
  taskId?: string | null;
  defaultSprintId?: string;
  users: DrawerUser[];
  sprints: DrawerSprint[];
  onClose: () => void;
  onSaved: (task: TaskDetail) => void;
  onDeleted?: (id: string) => void;
}

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "IN_REVIEW", label: "In Review" },
  { value: "DONE", label: "Done" },
];

const PRIORITY_OPTIONS: { value: Priority; label: string }[] = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
];

function toDateInput(d?: string | null) {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

export default function TaskDrawer({
  open,
  taskId,
  defaultSprintId,
  users,
  sprints,
  onClose,
  onSaved,
  onDeleted,
}: TaskDrawerProps) {
  const [task, setTask] = useState<TaskDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Form fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("TODO");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [estimate, setEstimate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [sprintId, setSprintId] = useState("");
  const [assigneeId, setAssigneeId] = useState("");

  // Subtasks
  const [subtasks, setSubtasks] = useState<TaskDetail["subtasks"]>([]);
  const [newSubtask, setNewSubtask] = useState("");
  const [addingSubtask, setAddingSubtask] = useState(false);

  // Attachments
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const isNew = !taskId;

  useEffect(() => {
    if (!open) return;
    if (isNew) {
      setTask(null);
      setTitle(""); setDescription(""); setStatus("TODO"); setPriority("MEDIUM");
      setEstimate(""); setDueDate(""); setSprintId(defaultSprintId ?? ""); setAssigneeId("");
      setSubtasks([]); setAttachments([]);
      return;
    }
    setLoading(true);
    taskService.getById(taskId!)
      .then((t) => {
        setTask(t);
        setTitle(t.title); setDescription(t.description ?? "");
        setStatus(t.status); setPriority(t.priority);
        setEstimate(t.estimate != null ? String(t.estimate) : "");
        setDueDate(toDateInput(t.dueDate)); setSprintId(t.sprintId ?? "");
        setAssigneeId(t.assigneeId ?? "");
        setSubtasks(t.subtasks); setAttachments(t.attachments);
      })
      .catch(() => toast.error("Failed to load task"))
      .finally(() => setLoading(false));
  }, [open, taskId, isNew, defaultSprintId]);

  const handleSave = async () => {
    if (!title.trim()) { toast.error("Title is required"); return; }
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description || undefined,
        status, priority,
        estimate: estimate ? Number(estimate) : undefined,
        dueDate: dueDate || undefined,
        sprintId: sprintId || undefined,
        assigneeId: assigneeId || undefined,
      };
      const saved = isNew
        ? await taskService.create(payload)
        : await taskService.update(taskId!, payload);
      toast.success(isNew ? "Task created" : "Task updated");
      onSaved(saved);
    } catch {
      toast.error("Failed to save task");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!taskId || !confirm("Delete this task?")) return;
    setDeleting(true);
    try {
      await taskService.remove(taskId);
      toast.success("Task deleted");
      onDeleted?.(taskId);
      onClose();
    } catch {
      toast.error("Failed to delete task");
    } finally {
      setDeleting(false);
    }
  };

  const handleAddSubtask = async () => {
    if (!newSubtask.trim() || !taskId) return;
    setAddingSubtask(true);
    try {
      const sub = await taskService.create({ title: newSubtask.trim(), parentId: taskId, status: "TODO", priority: "MEDIUM" });
      setSubtasks((prev) => [...prev, { id: sub.id, title: sub.title, status: sub.status, priority: sub.priority, assigneeId: sub.assigneeId ?? null, assignee: null }]);
      setNewSubtask("");
    } catch { toast.error("Failed to add subtask"); }
    finally { setAddingSubtask(false); }
  };

  const handleToggleSubtask = async (sub: TaskDetail["subtasks"][0]) => {
    const newStatus: TaskStatus = sub.status === "DONE" ? "TODO" : "DONE";
    await taskService.updateStatus(sub.id, newStatus);
    setSubtasks((prev) => prev.map((s) => s.id === sub.id ? { ...s, status: newStatus } : s));
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !taskId) return;
    setUploading(true);
    try {
      const att = await taskService.uploadAttachment(taskId, file);
      setAttachments((prev) => [...prev, att]);
      toast.success("File uploaded");
    } catch { toast.error("Upload failed"); }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = ""; }
  };

  const handleDeleteAttachment = async (att: Attachment) => {
    if (!taskId) return;
    try {
      await taskService.deleteAttachment(taskId, att.id);
      setAttachments((prev) => prev.filter((a) => a.id !== att.id));
    } catch { toast.error("Failed to remove attachment"); }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div className="flex-1 bg-black/30" onClick={onClose} />

      {/* Drawer panel */}
      <div className="w-full max-w-xl bg-white dark:bg-slate-900 shadow-2xl overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-700 sticky top-0 bg-white dark:bg-slate-900 z-10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {isNew ? "New Task" : "Edit Task"}
          </h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
            <X size={16} />
          </button>
        </div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">Loading…</div>
        ) : (
          <div className="flex-1 p-5 space-y-5">
            {/* Title */}
            <div className="space-y-1.5">
              <Label>Title *</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Task title…" disabled={saving} />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label>Description</Label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What needs to be done?"
                disabled={saving}
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50 resize-none"
              />
            </div>

            {/* Status + Priority */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Status</Label>
                <select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)} disabled={saving}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                  {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Priority</Label>
                <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} disabled={saving}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                  {PRIORITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>

            {/* Sprint + Assignee */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Sprint</Label>
                <select value={sprintId} onChange={(e) => setSprintId(e.target.value)} disabled={saving}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                  <option value="">— No sprint —</option>
                  {sprints.map((s) => (
                    <option key={s.id} value={s.id}>{s.projectName} · #{s.sprintNumber} {s.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Assignee</Label>
                <select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} disabled={saving}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                  <option value="">— Unassigned —</option>
                  {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
            </div>

            {/* Estimate + Due Date */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Estimate (hours)</Label>
                <Input type="number" min={0} step={0.5} value={estimate} onChange={(e) => setEstimate(e.target.value)} placeholder="e.g. 4" disabled={saving} />
              </div>
              <div className="space-y-1.5">
                <Label>Due date</Label>
                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} disabled={saving} />
              </div>
            </div>

            {/* Subtasks */}
            {!isNew && (
              <div className="space-y-2">
                <Label>Subtasks ({subtasks.length})</Label>
                <div className="space-y-1">
                  {subtasks.map((sub) => (
                    <div key={sub.id} className="flex items-center gap-2 text-sm">
                      <button onClick={() => handleToggleSubtask(sub)} className="text-slate-400 hover:text-primary shrink-0">
                        {sub.status === "DONE" ? <CheckSquare size={15} className="text-green-500" /> : <Square size={15} />}
                      </button>
                      <span className={sub.status === "DONE" ? "line-through text-slate-400 flex-1 truncate" : "flex-1 truncate text-slate-800 dark:text-slate-200"}>
                        {sub.title}
                      </span>
                      <Badge variant={sub.priority === "HIGH" || sub.priority === "CRITICAL" ? "warning" : "default"} className="shrink-0 text-xs">
                        {sub.priority}
                      </Badge>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input value={newSubtask} onChange={(e) => setNewSubtask(e.target.value)} placeholder="Add subtask…"
                    onKeyDown={(e) => e.key === "Enter" && handleAddSubtask()} disabled={addingSubtask} className="text-sm" />
                  <Button size="sm" variant="outline" onClick={handleAddSubtask} disabled={addingSubtask || !newSubtask.trim()}>
                    <Plus size={13} />
                  </Button>
                </div>
              </div>
            )}

            {/* Attachments */}
            {!isNew && (
              <div className="space-y-2">
                <Label>Attachments ({attachments.length})</Label>
                <div className="space-y-1.5">
                  {attachments.map((att) => {
                    const isImage = att.mimeType.startsWith("image/");
                    const url = attachmentUrl(att.url);
                    return (
                      <div key={att.id} className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                        {isImage
                          ? <ImageIcon size={14} className="text-blue-400 shrink-0" />
                          : <FileText size={14} className="text-red-400 shrink-0" />}
                        <span className="text-xs text-slate-700 dark:text-slate-300 flex-1 truncate">{att.name}</span>
                        <span className="text-xs text-slate-400 shrink-0">{(att.size / 1024).toFixed(0)} KB</span>
                        <a href={url} target="_blank" rel="noreferrer" className="p-1 text-slate-400 hover:text-primary shrink-0">
                          <ExternalLink size={12} />
                        </a>
                        <button onClick={() => handleDeleteAttachment(att)} className="p-1 text-slate-400 hover:text-red-500 shrink-0">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div>
                  <input ref={fileRef} type="file" accept="image/*,.pdf" className="hidden" onChange={handleUpload} />
                  <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
                    <Paperclip size={13} className="mr-1" />
                    {uploading ? "Uploading…" : "Attach file"}
                  </Button>
                  <p className="text-xs text-slate-400 mt-1">Images (JPEG, PNG, WebP) or PDF · max 10 MB</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2 sticky bottom-0 bg-white dark:bg-slate-900">
          <Button onClick={handleSave} disabled={saving || loading} className="flex-1">
            <Save size={14} className="mr-1.5" />
            {saving ? "Saving…" : isNew ? "Create task" : "Save changes"}
          </Button>
          {!isNew && (
            <Button variant="destructive" size="icon" disabled={deleting} onClick={handleDelete} title="Delete task">
              <Trash2 size={14} />
            </Button>
          )}
          <Button variant="outline" onClick={onClose} disabled={saving}>Cancel</Button>
        </div>
      </div>
    </div>
  );
}

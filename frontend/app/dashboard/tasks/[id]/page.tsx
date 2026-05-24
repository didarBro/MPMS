"use client";

import { useState, useEffect, use, useRef } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  Paperclip,
  Trash2,
  Send,
  Reply,
  Calendar,
  Clock,
  User,
  CheckCircle2,
  Circle,
  AlertTriangle,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/src/store";
import { taskService, attachmentUrl } from "@/src/services/task.service";
import type { TaskDetail, Comment, TaskStatus } from "@/src/types";
import { getInitials } from "@/src/utils/helpers";
import { cn } from "@/lib/utils";

// ─── status / priority helpers ──────────────────────────────────────────────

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

const priorityVariant: Record<string, "default" | "warning" | "danger"> = {
  LOW: "default",
  MEDIUM: "default",
  HIGH: "warning",
  CRITICAL: "danger",
};

const activityIcon: Record<string, string> = {
  created: "🆕",
  status_changed: "🔄",
  comment_added: "💬",
  attachment_added: "📎",
  attachment_removed: "🗑",
  assigned: "👤",
};

// ─── workflow action panel ───────────────────────────────────────────────────

function WorkflowPanel({
  task,
  canApprove,
  onStatusChange,
}: {
  task: TaskDetail;
  canApprove: boolean;
  onStatusChange: (s: TaskStatus) => Promise<void>;
}) {
  const [loading, setLoading] = useState(false);

  const change = async (s: TaskStatus) => {
    setLoading(true);
    try {
      await onStatusChange(s);
    } finally {
      setLoading(false);
    }
  };

  const { status } = task;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === "TODO" && (
        <Button size="sm" onClick={() => change("IN_PROGRESS")} disabled={loading}>
          Start Working
        </Button>
      )}
      {status === "IN_PROGRESS" && (
        <>
          <Button size="sm" onClick={() => change("IN_REVIEW")} disabled={loading}>
            Submit for Review
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => change("TODO")}
            disabled={loading}
          >
            Back to To Do
          </Button>
        </>
      )}
      {status === "IN_REVIEW" && canApprove && (
        <>
          <Button
            size="sm"
            className="bg-green-600 hover:bg-green-700 text-white"
            onClick={() => change("DONE")}
            disabled={loading}
          >
            <CheckCircle2 size={14} className="mr-1" />
            Approve
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => change("IN_PROGRESS")}
            disabled={loading}
          >
            Request Changes
          </Button>
        </>
      )}
      {status === "IN_REVIEW" && !canApprove && (
        <div className="flex items-center gap-2 text-sm text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2">
          <AlertTriangle size={14} />
          Awaiting manager approval
        </div>
      )}
      {status === "DONE" && canApprove && (
        <Button size="sm" variant="outline" onClick={() => change("IN_PROGRESS")} disabled={loading}>
          Reopen
        </Button>
      )}
    </div>
  );
}

// ─── comment item ────────────────────────────────────────────────────────────

function CommentItem({
  comment,
  currentUserId,
  taskId,
  onReply,
  onDelete,
}: {
  comment: Comment;
  currentUserId: string;
  taskId: string;
  onReply: (parentId: string, authorName: string) => void;
  onDelete: (commentId: string) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold shrink-0 mt-0.5">
          {getInitials(comment.user.name)}
        </span>
        <div className="flex-1 min-w-0">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                {comment.user.name}
              </span>
              <span className="text-xs text-slate-400 shrink-0">
                {new Date(comment.createdAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-words">
              {comment.content}
            </p>
          </div>
          <div className="flex items-center gap-3 mt-1 px-1">
            <button
              onClick={() => onReply(comment.id, comment.user.name)}
              className="text-xs text-slate-400 hover:text-primary flex items-center gap-1 transition-colors"
            >
              <Reply size={11} />
              Reply
            </button>
            {comment.userId === currentUserId && (
              <button
                onClick={() => onDelete(comment.id)}
                className="text-xs text-slate-400 hover:text-red-500 flex items-center gap-1 transition-colors"
              >
                <Trash2 size={11} />
                Delete
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Replies */}
      {comment.replies.length > 0 && (
        <div className="ml-11 space-y-3">
          {comment.replies.map((reply) => (
            <div key={reply.id} className="flex gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-[10px] font-semibold shrink-0 mt-0.5">
                {getInitials(reply.user.name)}
              </span>
              <div className="flex-1 min-w-0">
                <div className="bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">
                      {reply.user.name}
                    </span>
                    <span className="text-xs text-slate-400 shrink-0">
                      {new Date(reply.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-words">
                    {reply.content}
                  </p>
                </div>
                {reply.userId === currentUserId && (
                  <button
                    onClick={() => onDelete(reply.id)}
                    className="text-xs text-slate-400 hover:text-red-500 flex items-center gap-1 mt-1 px-1 transition-colors"
                  >
                    <Trash2 size={11} />
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── main page ───────────────────────────────────────────────────────────────

export default function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuthStore();
  const [task, setTask] = useState<TaskDetail | null>(null);
  const [loading, setLoading] = useState(true);

  // comment state
  const [commentText, setCommentText] = useState("");
  const [replyTo, setReplyTo] = useState<{ id: string; name: string } | null>(null);
  const [submittingComment, setSubmittingComment] = useState(false);
  const commentInputRef = useRef<HTMLTextAreaElement>(null);

  // attachment upload
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    taskService
      .getById(id)
      .then(setTask)
      .catch(() => toast.error("Failed to load task"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleStatusChange = async (newStatus: TaskStatus) => {
    if (!task) return;
    const prev = task.status;
    setTask((t) => t && { ...t, status: newStatus });
    try {
      await taskService.updateStatus(task.id, newStatus);
      const refreshed = await taskService.getById(task.id);
      setTask(refreshed);
      toast.success(`Status updated to ${statusLabel[newStatus]}`);
    } catch (err: unknown) {
      setTask((t) => t && { ...t, status: prev });
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg ?? "Failed to update status");
    }
  };

  const handleSubmitComment = async () => {
    if (!task || !commentText.trim()) return;
    setSubmittingComment(true);
    try {
      const comment = await taskService.addComment(task.id, commentText.trim(), replyTo?.id);
      if (replyTo) {
        setTask((t) =>
          t && {
            ...t,
            comments: t.comments.map((c) =>
              c.id === replyTo.id ? { ...c, replies: [...c.replies, comment] } : c
            ),
          }
        );
      } else {
        setTask((t) => t && { ...t, comments: [...t.comments, comment] });
      }
      setCommentText("");
      setReplyTo(null);
    } catch {
      toast.error("Failed to add comment");
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!task) return;
    try {
      await taskService.deleteComment(task.id, commentId);
      setTask((t) => {
        if (!t) return t;
        return {
          ...t,
          comments: t.comments
            .filter((c) => c.id !== commentId)
            .map((c) => ({ ...c, replies: c.replies.filter((r) => r.id !== commentId) })),
        };
      });
      toast.success("Comment deleted");
    } catch {
      toast.error("Failed to delete comment");
    }
  };

  const handleUploadAttachment = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !task) return;
    setUploading(true);
    try {
      const att = await taskService.uploadAttachment(task.id, file);
      setTask((t) => t && { ...t, attachments: [...t.attachments, att] });
      toast.success("Attachment uploaded");
    } catch {
      toast.error("Failed to upload file");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDeleteAttachment = async (attId: string) => {
    if (!task) return;
    try {
      await taskService.deleteAttachment(task.id, attId);
      setTask((t) => t && { ...t, attachments: t.attachments.filter((a) => a.id !== attId) });
      toast.success("Attachment removed");
    } catch {
      toast.error("Failed to remove attachment");
    }
  };

  const startReply = (parentId: string, authorName: string) => {
    setReplyTo({ id: parentId, name: authorName });
    setTimeout(() => commentInputRef.current?.focus(), 100);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="h-6 bg-slate-100 dark:bg-slate-700 rounded w-1/4 animate-pulse" />
        <div className="h-10 bg-slate-100 dark:bg-slate-700 rounded-xl animate-pulse" />
        <div className="h-48 bg-slate-100 dark:bg-slate-700 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!task) return <p className="text-slate-400">Task not found.</p>;

  const isOwner = user?.id === task.assigneeId;
  const doneTasks = task.subtasks.filter((s) => s.status === "DONE").length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back */}
      <Link
        href="/dashboard/tasks"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-primary transition-colors"
      >
        <ArrowLeft size={14} />
        My Tasks
      </Link>

      {/* Header */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 space-y-4">
        {/* Breadcrumb */}
        {task.sprint && (
          <p className="text-xs text-slate-400">
            {task.sprint.project.name} › Sprint {task.sprint.sprintNumber}: {task.sprint.name}
          </p>
        )}

        <div className="flex items-start justify-between gap-4">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
            {task.title}
          </h1>
          <Badge variant={statusVariant[task.status]} className="shrink-0">
            {statusLabel[task.status]}
          </Badge>
        </div>

        {/* Workflow actions */}
        <WorkflowPanel
          task={task}
          canApprove={task.canApprove}
          onStatusChange={handleStatusChange}
        />

        {/* Meta grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-100 dark:border-slate-700">
          <div>
            <p className="text-xs text-slate-400 mb-1">Priority</p>
            <Badge variant={priorityVariant[task.priority]} className="text-xs">
              {task.priority}
            </Badge>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Assignee</p>
            {task.assignee ? (
              <div className="flex items-center gap-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-primary text-[10px] font-semibold">
                  {getInitials(task.assignee.name)}
                </span>
                <span className="text-sm text-slate-700 dark:text-slate-300 truncate">
                  {task.assignee.name}
                </span>
              </div>
            ) : (
              <span className="text-sm text-slate-400 flex items-center gap-1">
                <User size={13} /> Unassigned
              </span>
            )}
          </div>
          {task.estimate != null && (
            <div>
              <p className="text-xs text-slate-400 mb-1">Estimate</p>
              <span className="text-sm text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Clock size={13} />
                {task.estimate}h
              </span>
            </div>
          )}
          {task.dueDate && (
            <div>
              <p className="text-xs text-slate-400 mb-1">Due Date</p>
              <span className="text-sm text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Calendar size={13} />
                {new Date(task.dueDate).toLocaleDateString()}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      {task.description && (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
            Description
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 whitespace-pre-wrap">
            {task.description}
          </p>
        </div>
      )}

      {/* Subtasks */}
      {task.subtasks.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Subtasks
            </h2>
            <span className="text-xs text-slate-400">
              {doneTasks}/{task.subtasks.length} done
            </span>
          </div>
          {/* progress */}
          <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden mb-3">
            <div
              className="h-full bg-green-500 rounded-full"
              style={{
                width: `${task.subtasks.length > 0 ? (doneTasks / task.subtasks.length) * 100 : 0}%`,
              }}
            />
          </div>
          <div className="space-y-2">
            {task.subtasks.map((sub) => (
              <div key={sub.id} className="flex items-center gap-3">
                {sub.status === "DONE" ? (
                  <CheckCircle2 size={16} className="text-green-500 shrink-0" />
                ) : (
                  <Circle size={16} className="text-slate-300 dark:text-slate-600 shrink-0" />
                )}
                <Link
                  href={`/dashboard/tasks/${sub.id}`}
                  className={cn(
                    "flex-1 text-sm hover:text-primary transition-colors truncate",
                    sub.status === "DONE"
                      ? "line-through text-slate-400"
                      : "text-slate-700 dark:text-slate-300"
                  )}
                >
                  {sub.title}
                </Link>
                {sub.assignee && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 text-[10px] font-semibold shrink-0">
                    {getInitials(sub.assignee.name)}
                  </span>
                )}
                <Badge
                  variant={
                    statusVariant[sub.status as TaskStatus] ?? "default"
                  }
                  className="text-xs"
                >
                  {statusLabel[sub.status as TaskStatus] ?? sub.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Attachments */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Attachments ({task.attachments.length})
          </h2>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleUploadAttachment}
            />
            <Button
              size="sm"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              <Paperclip size={13} className="mr-1.5" />
              {uploading ? "Uploading…" : "Attach file"}
            </Button>
          </div>
        </div>
        {task.attachments.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-4">No attachments yet</p>
        ) : (
          <div className="space-y-2">
            {task.attachments.map((att) => (
              <div
                key={att.id}
                className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/30"
              >
                <Paperclip size={14} className="text-slate-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-800 dark:text-slate-200 truncate">{att.name}</p>
                  <p className="text-xs text-slate-400">
                    {(att.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <a
                  href={attachmentUrl(att.url)}
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-400 hover:text-slate-700 transition-colors"
                  title="Download"
                >
                  <Download size={13} />
                </a>
                {(isOwner || task.canApprove) && (
                  <button
                    onClick={() => handleDeleteAttachment(att.id)}
                    className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-600 transition-colors"
                    title="Remove"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Comments */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-5">
          Comments ({task.comments.reduce((n, c) => n + 1 + c.replies.length, 0)})
        </h2>

        {task.comments.length > 0 && (
          <div className="space-y-5 mb-6">
            {task.comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                currentUserId={user?.id ?? ""}
                taskId={task.id}
                onReply={startReply}
                onDelete={handleDeleteComment}
              />
            ))}
          </div>
        )}

        {/* Comment input */}
        <div className="border-t border-slate-100 dark:border-slate-700 pt-4 space-y-2">
          {replyTo && (
            <div className="flex items-center justify-between text-xs bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg px-3 py-2">
              <span>Replying to {replyTo.name}</span>
              <button onClick={() => setReplyTo(null)} className="hover:underline">
                Cancel
              </button>
            </div>
          )}
          <div className="flex gap-3 items-end">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold shrink-0">
              {getInitials(user?.name ?? "U")}
            </span>
            <div className="flex-1">
              <textarea
                ref={commentInputRef}
                rows={2}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    handleSubmitComment();
                  }
                }}
                placeholder={replyTo ? `Reply to ${replyTo.name}…` : "Add a comment… (Ctrl+Enter to submit)"}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>
            <Button
              size="sm"
              onClick={handleSubmitComment}
              disabled={submittingComment || !commentText.trim()}
            >
              <Send size={13} />
            </Button>
          </div>
        </div>
      </div>

      {/* Activity Log */}
      {task.activityLogs.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
            Activity
          </h2>
          <div className="space-y-3">
            {task.activityLogs.map((log) => (
              <div key={log.id} className="flex items-start gap-3 text-sm">
                <span className="shrink-0 text-base leading-none mt-0.5">
                  {activityIcon[log.action] ?? "📝"}
                </span>
                <div className="flex-1 min-w-0">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {log.user.name}
                  </span>{" "}
                  <span className="text-slate-500">
                    {log.action === "status_changed" && `changed status: ${log.detail}`}
                    {log.action === "comment_added" && "added a comment"}
                    {log.action === "attachment_added" && `attached ${log.detail}`}
                    {log.action === "attachment_removed" && `removed ${log.detail}`}
                    {log.action === "created" && "created this task"}
                    {!["status_changed", "comment_added", "attachment_added", "attachment_removed", "created"].includes(log.action) &&
                      (log.detail ?? log.action)}
                  </span>
                </div>
                <span className="text-xs text-slate-400 shrink-0">
                  {new Date(log.createdAt).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

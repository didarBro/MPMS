"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { X, Save, Trash2, Plus, UserMinus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { teamService } from "@/src/services/team.service";
import type { TeamDetail, TeamMemberItem, TeamRole, ProjectWithStats } from "@/src/types";
import type { UserListItem } from "@/src/services/user.service";
import { getInitials } from "@/src/utils/helpers";
import { cn } from "@/lib/utils";

const TEAM_ROLES: TeamRole[] = ["ADMIN", "MANAGER", "MEMBER"];

const roleVariant: Record<TeamRole, "danger" | "warning" | "default"> = {
  ADMIN: "danger",
  MANAGER: "warning",
  MEMBER: "default",
};

interface TeamDrawerProps {
  open: boolean;
  teamId?: string | null;
  projects: ProjectWithStats[];
  allUsers: UserListItem[];
  onClose: () => void;
  onSaved: (team: TeamDetail) => void;
  onDeleted?: (id: string) => void;
}

export default function TeamDrawer({
  open,
  teamId,
  projects,
  allUsers,
  onClose,
  onSaved,
  onDeleted,
}: TeamDrawerProps) {
  const isNew = !teamId;

  const [team, setTeam] = useState<TeamDetail | null>(null);
  const [loading, setLoading] = useState(false);

  // Form fields
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState("");

  // Member management
  const [addUserId, setAddUserId] = useState("");
  const [addRole, setAddRole] = useState<TeamRole>("MEMBER");
  const [addingMember, setAddingMember] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (isNew) {
      setTeam(null);
      setName(""); setDescription(""); setProjectId(projects[0]?.id ?? "");
      return;
    }
    setLoading(true);
    teamService.getById(teamId!)
      .then((t) => {
        setTeam(t);
        setName(t.name);
        setDescription(t.description ?? "");
        setProjectId(t.projectId);
      })
      .catch(() => toast.error("Failed to load team"))
      .finally(() => setLoading(false));
  }, [open, teamId, isNew, projects]);

  const handleSave = async () => {
    if (!name.trim()) { toast.error("Team name is required"); return; }
    if (!projectId) { toast.error("Project is required"); return; }
    setSaving(true);
    try {
      const saved = isNew
        ? await teamService.create({ name: name.trim(), description: description || undefined, projectId })
        : await teamService.update(teamId!, { name: name.trim(), description: description || null });
      toast.success(isNew ? "Team created" : "Team updated");
      onSaved(saved);
      if (isNew) onClose();
      else setTeam(saved);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg ?? "Failed to save team");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!teamId || !confirm(`Delete "${name}"? All team members will be removed.`)) return;
    setDeleting(true);
    try {
      await teamService.remove(teamId);
      toast.success("Team deleted");
      onDeleted?.(teamId);
      onClose();
    } catch {
      toast.error("Failed to delete team");
    } finally {
      setDeleting(false);
    }
  };

  const handleAddMember = async () => {
    if (!addUserId || !teamId) return;
    setAddingMember(true);
    try {
      const member = await teamService.addMember(teamId, { userId: addUserId, role: addRole });
      setTeam((prev) => prev && { ...prev, members: [...prev.members, member] });
      setAddUserId("");
      toast.success("Member added");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg ?? "Failed to add member");
    } finally {
      setAddingMember(false);
    }
  };

  const handleRoleChange = async (member: TeamMemberItem, newRole: TeamRole) => {
    if (!teamId) return;
    setUpdatingRoleId(member.id);
    try {
      await teamService.updateMemberRole(teamId, member.id, newRole);
      setTeam((prev) =>
        prev && {
          ...prev,
          members: prev.members.map((m) => m.id === member.id ? { ...m, role: newRole } : m),
        }
      );
    } catch {
      toast.error("Failed to update role");
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const handleRemoveMember = async (member: TeamMemberItem) => {
    if (!teamId) return;
    setRemovingId(member.id);
    try {
      await teamService.removeMember(teamId, member.id);
      setTeam((prev) =>
        prev && { ...prev, members: prev.members.filter((m) => m.id !== member.id) }
      );
      toast.success("Member removed");
    } catch {
      toast.error("Failed to remove member");
    } finally {
      setRemovingId(null);
    }
  };

  // Users not yet in the team
  const memberUserIds = new Set(team?.members.map((m) => m.user.id) ?? []);
  const availableUsers = allUsers.filter((u) => !memberUserIds.has(u.id));

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30" onClick={onClose} />
      <div className="w-full max-w-xl bg-white dark:bg-slate-900 shadow-2xl overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-700 sticky top-0 bg-white dark:bg-slate-900 z-10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {isNew ? "New Team" : "Edit Team"}
          </h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
            <X size={16} />
          </button>
        </div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">Loading…</div>
        ) : (
          <div className="flex-1 p-5 space-y-5">
            {/* Team Info */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Team Name *</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Frontend Team" disabled={saving} />
              </div>

              <div className="space-y-1.5">
                <Label>Project *</Label>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  disabled={saving || !isNew}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50"
                >
                  <option value="">— Select project —</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                {!isNew && (
                  <p className="text-xs text-slate-400">Project cannot be changed after team creation</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label>Description</Label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What does this team do?"
                  disabled={saving}
                  className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50 resize-none"
                />
              </div>
            </div>

            {/* Members section — edit mode only */}
            {!isNew && team && (
              <div className="border-t border-slate-200 dark:border-slate-700 pt-5 space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Members ({team.members.length})</Label>
                </div>

                {/* Member list */}
                <div className="space-y-2">
                  {team.members.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold shrink-0">
                        {getInitials(member.user.name)}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{member.user.name}</p>
                        <p className="text-xs text-slate-400 truncate">{member.user.email}</p>
                      </div>
                      <select
                        value={member.role}
                        onChange={(e) => handleRoleChange(member, e.target.value as TeamRole)}
                        disabled={updatingRoleId === member.id}
                        className="h-7 rounded border border-input bg-transparent px-2 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50 shrink-0"
                      >
                        {TEAM_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                      <button
                        onClick={() => handleRemoveMember(member)}
                        disabled={removingId === member.id}
                        className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-600 disabled:opacity-40 shrink-0"
                        title="Remove member"
                      >
                        <UserMinus size={13} />
                      </button>
                    </div>
                  ))}

                  {team.members.length === 0 && (
                    <p className="text-xs text-slate-400 text-center py-4">No members yet</p>
                  )}
                </div>

                {/* Add member */}
                {availableUsers.length > 0 && (
                  <div className="flex gap-2 pt-1">
                    <select
                      value={addUserId}
                      onChange={(e) => setAddUserId(e.target.value)}
                      className="flex-1 h-9 rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    >
                      <option value="">— Select user —</option>
                      {availableUsers.map((u) => (
                        <option key={u.id} value={u.id}>{u.name}</option>
                      ))}
                    </select>
                    <select
                      value={addRole}
                      onChange={(e) => setAddRole(e.target.value as TeamRole)}
                      className="h-9 rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring w-28"
                    >
                      {TEAM_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                    <Button
                      size="sm"
                      onClick={handleAddMember}
                      disabled={addingMember || !addUserId}
                    >
                      <Plus size={13} className="mr-1" />
                      Add
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2 sticky bottom-0 bg-white dark:bg-slate-900">
          <Button onClick={handleSave} disabled={saving || loading} className="flex-1">
            <Save size={14} className="mr-1.5" />
            {saving ? "Saving…" : isNew ? "Create Team" : "Save Changes"}
          </Button>
          {!isNew && (
            <Button variant="destructive" size="icon" disabled={deleting} onClick={handleDelete} title="Delete team">
              <Trash2 size={14} />
            </Button>
          )}
          <Button variant="outline" onClick={onClose} disabled={saving}>Cancel</Button>
        </div>
      </div>
    </div>
  );
}

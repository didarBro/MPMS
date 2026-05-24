"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import {
  Plus,
  Search,
  Users,
  Pencil,
  Trash2,
  FolderKanban,
  ShieldCheck,
  Shield,
  User as UserIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { userService, type UserFilters } from "@/src/services/user.service";
import { teamService } from "@/src/services/team.service";
import { projectService } from "@/src/services/project.service";
import { cn } from "@/lib/utils";
import { getInitials } from "@/src/utils/helpers";
import type {
  User,
  TeamWithStats,
  TeamDetail,
  Role,
  TeamRole,
  ProjectWithStats,
} from "@/src/types";
import type { UserListItem } from "@/src/services/user.service";
import MemberDrawer from "./_components/MemberDrawer";
import TeamDrawer from "./_components/TeamDrawer";

// ─── badge maps ───────────────────────────────────────────────────────────────
const systemRoleVariant: Record<Role, "danger" | "info"> = {
  ADMIN: "danger",
  USER: "info",
};

const teamRoleVariant: Record<TeamRole, "danger" | "warning" | "default"> = {
  ADMIN: "danger",
  MANAGER: "warning",
  MEMBER: "default",
};

type Tab = "members" | "teams";

// ─── Members tab ─────────────────────────────────────────────────────────────
function MembersTab({
  users,
  loading,
  filters,
  onFilterChange,
  onNew,
  onEdit,
}: {
  users: User[];
  loading: boolean;
  filters: UserFilters;
  onFilterChange: (f: UserFilters) => void;
  onNew: () => void;
  onEdit: (u: User) => void;
}) {
  const departments = Array.from(new Set(users.map((u) => u.department).filter(Boolean))) as string[];

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <Input
            value={filters.search ?? ""}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value || undefined })}
            placeholder="Search members…"
            className="pl-8 h-9 text-sm"
          />
        </div>
        <select
          value={filters.role ?? ""}
          onChange={(e) => onFilterChange({ ...filters, role: e.target.value || undefined })}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <option value="">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="USER">User</option>
        </select>
        <select
          value={filters.department ?? ""}
          onChange={(e) => onFilterChange({ ...filters, department: e.target.value || undefined })}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <option value="">All Departments</option>
          {departments.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select
          value={filters.isActive ?? ""}
          onChange={(e) => onFilterChange({ ...filters, isActive: e.target.value || undefined })}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <option value="">All Statuses</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
        <div className="flex-1" />
        <Button size="sm" onClick={onNew}>
          <Plus size={14} className="mr-1.5" />
          New Member
        </Button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-14 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : users.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Users size={36} className="text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-slate-500 font-medium">No members found</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Member</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Department</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Skills</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Role</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Status</th>
                <th className="text-right px-4 py-3 w-16" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold shrink-0">
                        {getInitials(u.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{u.name}</p>
                        <p className="text-xs text-slate-400 truncate">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-xs text-slate-600 dark:text-slate-400">
                    {u.department ?? <span className="text-slate-400">—</span>}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {u.skills.slice(0, 3).map((s) => (
                        <Badge key={s} variant="info" className="text-xs">{s}</Badge>
                      ))}
                      {u.skills.length > 3 && (
                        <Badge variant="outline" className="text-xs">+{u.skills.length - 3}</Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={systemRoleVariant[u.role]} className="text-xs">
                      {u.role}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <Badge variant={u.isActive ? "success" : "outline"} className="text-xs">
                      {u.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => onEdit(u)}
                      className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600"
                      title="Edit member"
                    >
                      <Pencil size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Teams tab ────────────────────────────────────────────────────────────────
function TeamsTab({
  teams,
  loading,
  projects,
  projectFilter,
  searchFilter,
  onProjectFilter,
  onSearchFilter,
  onNew,
  onEdit,
  onDelete,
}: {
  teams: TeamWithStats[];
  loading: boolean;
  projects: ProjectWithStats[];
  projectFilter: string;
  searchFilter: string;
  onProjectFilter: (v: string) => void;
  onSearchFilter: (v: string) => void;
  onNew: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string, name: string) => void;
}) {
  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <Input
            value={searchFilter}
            onChange={(e) => onSearchFilter(e.target.value)}
            placeholder="Search teams…"
            className="pl-8 h-9 text-sm"
          />
        </div>
        <select
          value={projectFilter}
          onChange={(e) => onProjectFilter(e.target.value)}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <option value="">All Projects</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <div className="flex-1" />
        <Button size="sm" onClick={onNew}>
          <Plus size={14} className="mr-1.5" />
          New Team
        </Button>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-36 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      ) : teams.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Users size={36} className="text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-slate-500 font-medium">No teams found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {teams.map((team) => (
            <Card key={team.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900 dark:text-white text-sm truncate">
                      {team.name}
                    </h3>
                    <div className="flex items-center gap-1 mt-0.5">
                      <FolderKanban size={11} className="text-slate-400 shrink-0" />
                      <span className="text-xs text-slate-500 truncate">{team.project.name}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      onClick={() => onEdit(team.id)}
                      className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      onClick={() => onDelete(team.id, team.name)}
                      className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {team.description && (
                  <p className="text-xs text-slate-500 mb-3 line-clamp-2">{team.description}</p>
                )}

                {/* Member avatars */}
                <div className="flex items-center gap-2 mt-3">
                  <div className="flex -space-x-1.5">
                    {team.members.slice(0, 5).map((m, i) => (
                      <span
                        key={i}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-primary text-xs font-semibold ring-2 ring-white dark:ring-slate-900"
                      >
                        {getInitials(m.user.name)}
                      </span>
                    ))}
                  </div>
                  <span className="text-xs text-slate-500">
                    {team._count.members} member{team._count.members !== 1 ? "s" : ""}
                  </span>
                  <button
                    onClick={() => onEdit(team.id)}
                    className="ml-auto text-xs text-primary hover:underline"
                  >
                    Manage →
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function TeamsPage() {
  const [tab, setTab] = useState<Tab>("members");

  // Members state
  const [users, setUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [userFilters, setUserFilters] = useState<UserFilters>({});
  const [memberDrawerOpen, setMemberDrawerOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Teams state
  const [teams, setTeams] = useState<TeamWithStats[]>([]);
  const [teamsLoading, setTeamsLoading] = useState(true);
  const [projectFilter, setProjectFilter] = useState("");
  const [teamSearch, setTeamSearch] = useState("");
  const [teamDrawerOpen, setTeamDrawerOpen] = useState(false);
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);

  // Shared data
  const [projects, setProjects] = useState<ProjectWithStats[]>([]);
  const [allUsers, setAllUsers] = useState<UserListItem[]>([]);

  useEffect(() => {
    projectService.list().then(setProjects).catch(() => null);
  }, []);

  // Fetch users when filters change
  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const data = await userService.listFull(userFilters);
      setUsers(data);
    } catch {
      toast.error("Failed to load members");
    } finally {
      setUsersLoading(false);
    }
  }, [userFilters]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  // Keep allUsers in sync for team drawer
  useEffect(() => {
    userService.list().then(setAllUsers).catch(() => null);
  }, [users]);

  // Fetch teams
  const fetchTeams = useCallback(async () => {
    setTeamsLoading(true);
    try {
      const data = await teamService.list({
        projectId: projectFilter || undefined,
        search: teamSearch || undefined,
      });
      setTeams(data);
    } catch {
      toast.error("Failed to load teams");
    } finally {
      setTeamsLoading(false);
    }
  }, [projectFilter, teamSearch]);

  useEffect(() => { fetchTeams(); }, [fetchTeams]);

  // Member drawer handlers
  const handleMemberSaved = (saved: User) => {
    setUsers((prev) => {
      const idx = prev.findIndex((u) => u.id === saved.id);
      if (idx >= 0) { const next = [...prev]; next[idx] = saved; return next; }
      return [saved, ...prev];
    });
    setAllUsers((prev) => {
      const idx = prev.findIndex((u) => u.id === saved.id);
      if (idx >= 0) { const next = [...prev]; next[idx] = { id: saved.id, name: saved.name, email: saved.email, role: saved.role }; return next; }
      return [{ id: saved.id, name: saved.name, email: saved.email, role: saved.role }, ...prev];
    });
    if (editingUser) setMemberDrawerOpen(false);
  };

  const handleMemberDeleted = (id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    setAllUsers((prev) => prev.filter((u) => u.id !== id));
  };

  // Team drawer handlers
  const handleTeamSaved = (saved: TeamDetail) => {
    setTeams((prev) => {
      const idx = prev.findIndex((t) => t.id === saved.id);
      const asStats: TeamWithStats = {
        ...saved,
        _count: saved._count,
        members: saved.members.map((m) => ({ user: { id: m.user.id, name: m.user.name, avatar: m.user.avatar } })),
      };
      if (idx >= 0) { const next = [...prev]; next[idx] = asStats; return next; }
      return [asStats, ...prev];
    });
    if (!editingTeamId) setTeamDrawerOpen(false);
  };

  const handleTeamDeleted = (id: string) => {
    setTeams((prev) => prev.filter((t) => t.id !== id));
  };

  const handleDeleteTeam = async (id: string, name: string) => {
    if (!confirm(`Delete team "${name}"? All members will be removed from the team.`)) return;
    try {
      await teamService.remove(id);
      setTeams((prev) => prev.filter((t) => t.id !== id));
      toast.success("Team deleted");
    } catch {
      toast.error("Failed to delete team");
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Teams & Roles</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Manage members, teams, and role assignments
        </p>
      </div>

      {/* Tab bar */}
      <div className="flex border-b border-slate-200 dark:border-slate-700">
        {(["members", "teams"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "px-4 py-2.5 text-sm font-medium capitalize border-b-2 -mb-px transition-colors",
              tab === t
                ? "border-primary text-primary"
                : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            )}
          >
            {t === "members" ? `Members (${users.length})` : `Teams (${teams.length})`}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "members" ? (
        <MembersTab
          users={users}
          loading={usersLoading}
          filters={userFilters}
          onFilterChange={setUserFilters}
          onNew={() => { setEditingUser(null); setMemberDrawerOpen(true); }}
          onEdit={(u) => { setEditingUser(u); setMemberDrawerOpen(true); }}
        />
      ) : (
        <TeamsTab
          teams={teams}
          loading={teamsLoading}
          projects={projects}
          projectFilter={projectFilter}
          searchFilter={teamSearch}
          onProjectFilter={setProjectFilter}
          onSearchFilter={setTeamSearch}
          onNew={() => { setEditingTeamId(null); setTeamDrawerOpen(true); }}
          onEdit={(id) => { setEditingTeamId(id); setTeamDrawerOpen(true); }}
          onDelete={handleDeleteTeam}
        />
      )}

      {/* Drawers */}
      <MemberDrawer
        open={memberDrawerOpen}
        user={editingUser}
        onClose={() => setMemberDrawerOpen(false)}
        onSaved={handleMemberSaved}
        onDeleted={handleMemberDeleted}
      />

      <TeamDrawer
        open={teamDrawerOpen}
        teamId={editingTeamId}
        projects={projects}
        allUsers={allUsers}
        onClose={() => setTeamDrawerOpen(false)}
        onSaved={handleTeamSaved}
        onDeleted={handleTeamDeleted}
      />
    </div>
  );
}

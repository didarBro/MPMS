"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  FolderKanban,
  Users,
  CheckSquare,
  Clock,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { reportService, type ReportsData, type ProjectReport, type UserReport } from "@/src/services/report.service";
import { getInitials } from "@/src/utils/helpers";

const statusVariant: Record<string, "default" | "info" | "success" | "warning" | "danger"> = {
  PLANNED: "default",
  ACTIVE: "info",
  COMPLETED: "success",
  ARCHIVED: "warning",
};

function ProgressBar({ value, className }: { value: number; className?: string }) {
  const color = value === 100 ? "bg-green-500" : value >= 60 ? "bg-primary" : value >= 30 ? "bg-yellow-500" : "bg-red-400";
  return (
    <div className={`h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden ${className ?? ""}`}>
      <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${value}%` }} />
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  color,
  bg,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ElementType;
  color: string;
  bg: string;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
            <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">{value}</p>
            {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
          </div>
          <div className={`${bg} p-3 rounded-xl`}>
            <Icon className={color} size={22} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ProjectsTab({ projects }: { projects: ProjectReport[] }) {
  if (projects.length === 0) {
    return <p className="text-sm text-slate-400 text-center py-12">No projects found.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">
            <th className="text-left py-3 px-4 font-medium">Project</th>
            <th className="text-left py-3 px-4 font-medium">Status</th>
            <th className="text-left py-3 px-4 font-medium min-w-40">Progress</th>
            <th className="text-right py-3 px-4 font-medium">Tasks</th>
            <th className="text-right py-3 px-4 font-medium">Remaining</th>
            <th className="text-right py-3 px-4 font-medium">Est. hrs</th>
            <th className="text-right py-3 px-4 font-medium">Logged hrs</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {projects.map((p) => {
            const remaining = p.totalTasks - p.doneTasks;
            return (
              <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                <td className="py-3 px-4">
                  <p className="font-medium text-slate-900 dark:text-white">{p.name}</p>
                  {p.client && <p className="text-xs text-slate-400 mt-0.5">{p.client}</p>}
                </td>
                <td className="py-3 px-4">
                  <Badge variant={statusVariant[p.status] ?? "default"} className="text-xs">
                    {p.status}
                  </Badge>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <ProgressBar value={p.percentComplete} className="flex-1" />
                    <span className="text-xs text-slate-500 w-9 text-right">{p.percentComplete}%</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-right text-slate-700 dark:text-slate-300">{p.totalTasks}</td>
                <td className="py-3 px-4 text-right">
                  <span className={remaining > 0 ? "text-orange-600 font-medium" : "text-green-600 font-medium"}>
                    {remaining}
                  </span>
                </td>
                <td className="py-3 px-4 text-right text-slate-500">{p.estimatedHours}h</td>
                <td className="py-3 px-4 text-right text-slate-700 dark:text-slate-300">{p.loggedHours}h</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function MembersTab({ users }: { users: UserReport[] }) {
  if (users.length === 0) {
    return <p className="text-sm text-slate-400 text-center py-12">No active members found.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">
            <th className="text-left py-3 px-4 font-medium">Member</th>
            <th className="text-left py-3 px-4 font-medium min-w-36">Completion</th>
            <th className="text-right py-3 px-4 font-medium">Assigned</th>
            <th className="text-right py-3 px-4 font-medium">Done</th>
            <th className="text-right py-3 px-4 font-medium">In Progress</th>
            <th className="text-right py-3 px-4 font-medium">Critical Open</th>
            <th className="text-right py-3 px-4 font-medium">Hours Logged</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {users.map((u) => (
            <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
              <td className="py-3 px-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold shrink-0">
                    {getInitials(u.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 dark:text-white truncate">{u.name}</p>
                    {u.department && <p className="text-xs text-slate-400 truncate">{u.department}</p>}
                  </div>
                </div>
              </td>
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <ProgressBar value={u.completionRate} className="flex-1" />
                  <span className="text-xs text-slate-500 w-9 text-right">{u.completionRate}%</span>
                </div>
              </td>
              <td className="py-3 px-4 text-right text-slate-700 dark:text-slate-300">{u.totalAssigned}</td>
              <td className="py-3 px-4 text-right text-green-600 font-medium">{u.completedTasks}</td>
              <td className="py-3 px-4 text-right text-blue-600">{u.inProgressTasks}</td>
              <td className="py-3 px-4 text-right">
                {u.criticalOpen > 0 ? (
                  <span className="inline-flex items-center gap-1 text-red-600 font-medium">
                    <AlertTriangle size={12} />
                    {u.criticalOpen}
                  </span>
                ) : (
                  <span className="text-slate-400">—</span>
                )}
              </td>
              <td className="py-3 px-4 text-right text-slate-700 dark:text-slate-300">{u.loggedHours}h</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type Tab = "projects" | "members";

export default function ReportsPage() {
  const [data, setData] = useState<ReportsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("projects");

  useEffect(() => {
    reportService
      .getAll()
      .then(setData)
      .catch(() => toast.error("Failed to load reports"))
      .finally(() => setLoading(false));
  }, []);

  const summary = data?.summary;

  const statCards = summary
    ? [
        {
          label: "Total Projects",
          value: summary.totalProjects,
          sub: `${summary.activeProjects} active`,
          icon: FolderKanban,
          color: "text-blue-600",
          bg: "bg-blue-50 dark:bg-blue-900/20",
        },
        {
          label: "Total Tasks",
          value: summary.totalTasks,
          sub: `${summary.completedTasks} completed`,
          icon: CheckSquare,
          color: "text-green-600",
          bg: "bg-green-50 dark:bg-green-900/20",
        },
        {
          label: "Hours Logged",
          value: `${summary.totalLoggedHours}h`,
          icon: Clock,
          color: "text-purple-600",
          bg: "bg-purple-50 dark:bg-purple-900/20",
        },
        {
          label: "Overall Progress",
          value: `${summary.overallProgress}%`,
          icon: TrendingUp,
          color: "text-orange-600",
          bg: "bg-orange-50 dark:bg-orange-900/20",
        },
      ]
    : [];

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "projects", label: "Projects", count: data?.projects.length },
    { id: "members", label: "Members", count: data?.users.length },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Reports</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Project progress, task breakdown, and time logged per project and member.
        </p>
      </div>

      {/* Summary cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <div className="h-16 animate-pulse bg-slate-100 dark:bg-slate-800 rounded-lg" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {statCards.map((s) => (
            <StatCard key={s.label} {...s} />
          ))}
        </div>
      )}

      {/* Tabs + table */}
      <Card>
        <CardHeader className="pb-0 px-0 pt-0">
          <div className="flex border-b border-slate-200 dark:border-slate-700 px-6 pt-5">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`pb-3 px-1 mr-6 text-sm font-medium border-b-2 transition-colors ${
                  tab === t.id
                    ? "border-primary text-primary"
                    : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                }`}
              >
                {t.label}
                {t.count !== undefined && (
                  <span className="ml-2 text-xs bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-full px-1.5 py-0.5">
                    {t.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="py-16 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
            </div>
          ) : tab === "projects" ? (
            <ProjectsTab projects={data?.projects ?? []} />
          ) : (
            <MembersTab users={data?.users ?? []} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import { useAuthStore } from "@/src/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FolderKanban,
  Users,
  CheckSquare,
  Clock,
  TrendingUp,
  AlertCircle,
} from "lucide-react";

const stats = [
  { label: "Active Projects", value: "3", icon: FolderKanban, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20" },
  { label: "Team Members", value: "7", icon: Users, color: "text-green-600", bg: "bg-green-50 dark:bg-green-900/20" },
  { label: "Open Tasks", value: "12", icon: CheckSquare, color: "text-orange-600", bg: "bg-orange-50 dark:bg-orange-900/20" },
  { label: "Hours Logged", value: "148", icon: Clock, color: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-900/20" },
];

const recentTasks = [
  { title: "Build product catalog with filters", project: "E-Commerce Platform", status: "IN_REVIEW", priority: "HIGH", assignee: "Eve Designer" },
  { title: "Implement shopping cart", project: "E-Commerce Platform", status: "IN_PROGRESS", priority: "HIGH", assignee: "Carol Dev" },
  { title: "REST API: Orders CRUD", project: "E-Commerce Platform", status: "IN_PROGRESS", priority: "HIGH", assignee: "Dave Engineer" },
  { title: "Biometric authentication", project: "Mobile Banking App", status: "IN_PROGRESS", priority: "CRITICAL", assignee: "Dave Engineer" },
  { title: "Write unit tests for auth", project: "E-Commerce Platform", status: "TODO", priority: "MEDIUM", assignee: "Frank QA" },
];

const statusColors: Record<string, "default" | "success" | "warning" | "danger" | "info"> = {
  TODO: "default",
  IN_PROGRESS: "info",
  IN_REVIEW: "warning",
  DONE: "success",
};

const priorityColors: Record<string, "default" | "success" | "warning" | "danger"> = {
  LOW: "default",
  MEDIUM: "default",
  HIGH: "warning",
  CRITICAL: "danger",
};

const statusLabels: Record<string, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  IN_REVIEW: "In Review",
  DONE: "Done",
};

export default function AdminDashboardPage() {
  const { user } = useAuthStore();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Good morning, {user?.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Here&apos;s what&apos;s happening across your projects today.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
                  <p className="text-3xl font-bold text-slate-900 dark:text-white mt-1">{value}</p>
                </div>
                <div className={`${bg} p-3 rounded-xl`}>
                  <Icon className={color} size={22} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent tasks */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-semibold">Active Tasks</CardTitle>
              <span className="text-xs text-slate-400">All projects</span>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentTasks.map((task, i) => (
                  <div key={i} className="flex items-start gap-3 px-6 py-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">{task.project} · {task.assignee}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge variant={priorityColors[task.priority]}>{task.priority}</Badge>
                      <Badge variant={statusColors[task.status]}>{statusLabels[task.status]}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Project overview */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <TrendingUp size={16} />
                Project Health
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { name: "E-Commerce Platform", progress: 55, status: "ACTIVE" },
                { name: "Mobile Banking App", progress: 25, status: "ACTIVE" },
                { name: "Analytics Dashboard", progress: 100, status: "COMPLETED" },
              ].map((p) => (
                <div key={p.name}>
                  <div className="flex justify-between items-center mb-1">
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">{p.name}</p>
                    <span className="text-xs text-slate-400">{p.progress}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${p.progress === 100 ? "bg-green-500" : "bg-primary"}`}
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <AlertCircle size={16} />
                Attention Needed
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-start gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-red-500 mt-1.5 flex-shrink-0" />
                <p className="text-xs text-slate-600 dark:text-slate-400">5 tasks due this sprint</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-orange-500 mt-1.5 flex-shrink-0" />
                <p className="text-xs text-slate-600 dark:text-slate-400">Stripe integration unstarted (Sprint 3)</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-yellow-500 mt-1.5 flex-shrink-0" />
                <p className="text-xs text-slate-600 dark:text-slate-400">2 tasks in review, awaiting approval</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

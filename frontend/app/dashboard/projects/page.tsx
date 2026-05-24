"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Search, FolderKanban, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { projectService } from "@/src/services/project.service";
import type { ProjectWithStats } from "@/src/types";

const statusVariant: Record<string, "default" | "info" | "success" | "warning" | "danger"> = {
  PLANNED: "default",
  ACTIVE: "info",
  COMPLETED: "success",
  ARCHIVED: "warning",
};

function ProgressBar({ value }: { value: number }) {
  const color =
    value === 100 ? "bg-green-500" : value >= 60 ? "bg-primary" : value >= 30 ? "bg-yellow-500" : "bg-red-400";
  return (
    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
    </div>
  );
}

export default function MyProjectsPage() {
  const [projects, setProjects] = useState<ProjectWithStats[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    projectService
      .listMy()
      .then(setProjects)
      .catch(() => toast.error("Failed to load projects"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.client ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Projects</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Projects you are a member of.
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects…"
          className="pl-9"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-200 dark:border-slate-700 p-5 animate-pulse"
            >
              <div className="h-4 bg-slate-100 dark:bg-slate-700 rounded w-3/4 mb-3" />
              <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded w-full mb-4" />
              <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <FolderKanban size={40} className="mx-auto mb-3 opacity-40" />
          <p className="text-sm">
            {search ? "No projects match your search." : "You are not a member of any project yet."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p) => {
            const pct =
              p.totalTasks > 0 ? Math.round((p.completedTasks / p.totalTasks) * 100) : 0;
            return (
              <Link
                key={p.id}
                href={`/dashboard/projects/${p.id}`}
                className="group rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-5 hover:border-primary/50 hover:shadow-sm transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white group-hover:text-primary transition-colors truncate">
                      {p.name}
                    </p>
                    {p.client && (
                      <p className="text-xs text-slate-400 mt-0.5 truncate">{p.client}</p>
                    )}
                  </div>
                  <Badge variant={statusVariant[p.status]} className="ml-2 shrink-0 text-xs">
                    {p.status}
                  </Badge>
                </div>

                <div className="space-y-1.5 mb-4">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Progress</span>
                    <span className="font-medium">{pct}%</span>
                  </div>
                  <ProgressBar value={pct} />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>
                    {p.completedTasks}/{p.totalTasks} tasks ·{" "}
                    {p._count.sprints} sprint{p._count.sprints !== 1 ? "s" : ""}
                  </span>
                  <span className="text-primary flex items-center gap-0.5 group-hover:gap-1 transition-all">
                    View <ArrowRight size={12} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

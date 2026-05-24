"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ProjectForm from "../../_components/ProjectForm";
import { projectService } from "@/src/services/project.service";
import type { Project } from "@/src/types";

export default function EditProjectPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    projectService
      .getById(id)
      .then(setProject)
      .catch(() => toast.error("Project not found"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (values: Parameters<typeof projectService.update>[1]) => {
    setIsSubmitting(true);
    try {
      await projectService.update(id, {
        ...values,
        budget: values.budget ? Number(values.budget) : undefined,
        thumbnail: values.thumbnail || undefined,
        startDate: values.startDate || undefined,
        endDate: values.endDate || undefined,
      });
      toast.success("Project updated!");
      router.push(`/admin/projects/${id}`);
    } catch {
      toast.error("Failed to update project");
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="h-96 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20 text-slate-500">
        Project not found.{" "}
        <Link href="/admin/projects" className="text-primary hover:underline">
          Back to projects
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Link
        href={`/admin/projects/${id}`}
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
      >
        <ArrowLeft size={15} />
        Back to project
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>Edit &ldquo;{project.name}&rdquo;</CardTitle>
        </CardHeader>
        <CardContent>
          <ProjectForm
            defaultValues={project}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            submitLabel="Save changes"
          />
        </CardContent>
      </Card>
    </div>
  );
}

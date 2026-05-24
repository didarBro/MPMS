"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ProjectForm from "../_components/ProjectForm";
import { projectService } from "@/src/services/project.service";

export default function NewProjectPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (values: Parameters<typeof projectService.create>[0]) => {
    setIsSubmitting(true);
    try {
      const project = await projectService.create({
        ...values,
        budget: values.budget ? Number(values.budget) : undefined,
        thumbnail: values.thumbnail || undefined,
        startDate: values.startDate || undefined,
        endDate: values.endDate || undefined,
      });
      toast.success("Project created!");
      router.push(`/admin/projects/${project.id}`);
    } catch {
      toast.error("Failed to create project");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Link
        href="/admin/projects"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
      >
        <ArrowLeft size={15} />
        Back to projects
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>Create new project</CardTitle>
        </CardHeader>
        <CardContent>
          <ProjectForm
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            submitLabel="Create project"
          />
        </CardContent>
      </Card>
    </div>
  );
}

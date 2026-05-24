"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CreateProjectPayload } from "@/src/services/project.service";
import type { Project } from "@/src/types";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  client: z.string().optional(),
  description: z.string().optional(),
  status: z.enum(["PLANNED", "ACTIVE", "COMPLETED", "ARCHIVED"]),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  budget: z.coerce.number().positive("Must be positive").optional().or(z.literal("")),
  thumbnail: z
    .string()
    .url("Must be a valid URL")
    .optional()
    .or(z.literal("")),
});

type FormInput = z.input<typeof schema>;
type FormValues = z.output<typeof schema>;

interface ProjectFormProps {
  defaultValues?: Partial<Project>;
  onSubmit: (values: CreateProjectPayload) => Promise<void>;
  isSubmitting: boolean;
  submitLabel: string;
}

function toDateInput(d?: string | null): string {
  if (!d) return "";
  return new Date(d).toISOString().slice(0, 10);
}

export default function ProjectForm({
  defaultValues,
  onSubmit,
  isSubmitting,
  submitLabel,
}: ProjectFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      client: defaultValues?.client ?? "",
      description: defaultValues?.description ?? "",
      status: defaultValues?.status ?? "PLANNED",
      startDate: toDateInput(defaultValues?.startDate),
      endDate: toDateInput(defaultValues?.endDate),
      budget: defaultValues?.budget ?? ("" as unknown as number),
      thumbnail: defaultValues?.thumbnail ?? "",
    },
  });

  const handleFormSubmit = async (values: FormValues) => {
    await onSubmit({
      ...values,
      budget: values.budget === "" ? undefined : values.budget,
      thumbnail: values.thumbnail || undefined,
      startDate: values.startDate || undefined,
      endDate: values.endDate || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      {/* Name */}
      <div className="space-y-1.5">
        <Label htmlFor="name">
          Project title <span className="text-red-500">*</span>
        </Label>
        <Input id="name" placeholder="E-Commerce Platform" disabled={isSubmitting} {...register("name")} />
        {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
      </div>

      {/* Client */}
      <div className="space-y-1.5">
        <Label htmlFor="client">Client</Label>
        <Input id="client" placeholder="Acme Corp" disabled={isSubmitting} {...register("client")} />
        {errors.client && <p className="text-xs text-red-500">{errors.client.message}</p>}
      </div>

      {/* Description */}
      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          rows={3}
          placeholder="Brief project description…"
          disabled={isSubmitting}
          className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50 resize-none"
          {...register("description")}
        />
        {errors.description && <p className="text-xs text-red-500">{errors.description.message}</p>}
      </div>

      {/* Status */}
      <div className="space-y-1.5">
        <Label htmlFor="status">Status</Label>
        <select
          id="status"
          disabled={isSubmitting}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50"
          {...register("status")}
        >
          <option value="PLANNED">Planned</option>
          <option value="ACTIVE">Active</option>
          <option value="COMPLETED">Completed</option>
          <option value="ARCHIVED">Archived</option>
        </select>
        {errors.status && <p className="text-xs text-red-500">{errors.status.message}</p>}
      </div>

      {/* Dates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="startDate">Start date</Label>
          <Input id="startDate" type="date" disabled={isSubmitting} {...register("startDate")} />
          {errors.startDate && <p className="text-xs text-red-500">{errors.startDate.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="endDate">End date</Label>
          <Input id="endDate" type="date" disabled={isSubmitting} {...register("endDate")} />
          {errors.endDate && <p className="text-xs text-red-500">{errors.endDate.message}</p>}
        </div>
      </div>

      {/* Budget */}
      <div className="space-y-1.5">
        <Label htmlFor="budget">Budget (USD)</Label>
        <Input
          id="budget"
          type="number"
          min={0}
          step={100}
          placeholder="50000"
          disabled={isSubmitting}
          {...register("budget")}
        />
        {errors.budget && <p className="text-xs text-red-500">{errors.budget.message}</p>}
      </div>

      {/* Thumbnail */}
      <div className="space-y-1.5">
        <Label htmlFor="thumbnail">Thumbnail URL (optional)</Label>
        <Input
          id="thumbnail"
          type="url"
          placeholder="https://example.com/cover.png"
          disabled={isSubmitting}
          {...register("thumbnail")}
        />
        {errors.thumbnail && <p className="text-xs text-red-500">{errors.thumbnail.message}</p>}
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={isSubmitting} className="min-w-28">
          {isSubmitting ? "Saving…" : submitLabel}
        </Button>
        <Button type="button" variant="outline" asChild>
          <Link href="/admin/projects">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}

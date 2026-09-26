import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().trim().min(1).max(140),
  description: z.string().trim().max(1000).optional(),
  dueDate: z.string().date().nullable().optional(),
  status: z.enum(["pending", "in_progress", "done"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  tags: z.array(z.string().trim().min(1).max(30)).max(10).optional(),
});

export const updateTaskSchema = createTaskSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Informe ao menos um campo para atualizar.",
  });

export const taskFiltersSchema = z.object({
  status: z.enum(["pending", "in_progress", "done"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  tag: z.string().trim().min(1).max(30).optional(),
});

export const reorderTasksSchema = z.object({
  taskIds: z.array(z.string()).min(1),
});

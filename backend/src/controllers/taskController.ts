import type { Response } from "express";
import { Types } from "mongoose";
import { z } from "zod";
import type { AuthRequest } from "../middlewares/authMiddleware";
import { Task } from "../models/Task";
import {
  createTaskSchema,
  reorderTasksSchema,
  taskFiltersSchema,
  updateTaskSchema,
} from "../schemas/taskSchema";

export async function createTask(req: AuthRequest, res: Response) {
  try {
    const data = createTaskSchema.parse(req.body);

    if (!req.userId) {
      return res.status(401).json({
        message: "Usuário não autenticado.",
      });
    }

    const lastTask = await Task.findOne({ userId: req.userId }).sort({ position: -1 });
    const task = await Task.create({
      ...data,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      userId: req.userId,
      position: (lastTask?.position ?? -1) + 1,
    });

    return res.status(201).json({ task });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        message: "Dados da tarefa inválidos.",
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Erro ao criar tarefa.",
    });
  }
}

export async function listTasks(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) {
      return res.status(401).json({
        message: "Usuário não autenticado.",
      });
    }

    const filters = taskFiltersSchema.parse(req.query);

    const query: {
      userId: string;
      status?: string;
      priority?: string;
      tags?: string;
    } = {
      userId: req.userId,
    };

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.priority) {
      query.priority = filters.priority;
    }

    if (filters.tag) {
      query.tags = filters.tag;
    }

    const tasks = await Task.find(query).sort({ position: 1, createdAt: -1 });

    return res.json({ tasks });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        message: "Filtros inválidos.",
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Erro ao buscar tarefas.",
    });
  }
}

export async function updateTask(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) {
      return res.status(401).json({
        message: "Usuário não autenticado.",
      });
    }

    const taskId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    if (!taskId || !Types.ObjectId.isValid(taskId)) {
      return res.status(404).json({
        message: "Tarefa não encontrada.",
      });
    }

    const data = updateTaskSchema.parse(req.body);

    const task = await Task.findOneAndUpdate(
      {
        _id: taskId,
        userId: req.userId,
      },
      {
        ...data,
        ...(data.dueDate !== undefined && {
          dueDate: data.dueDate ? new Date(data.dueDate) : null,
        }),
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!task) {
      return res.status(404).json({
        message: "Tarefa não encontrada.",
      });
    }

    return res.json({ task });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        message: "Dados da tarefa inválidos.",
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Erro ao atualizar tarefa.",
    });
  }
}

export async function deleteTask(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) {
      return res.status(401).json({
        message: 'Usuário não autenticado.',
      });
    }

    const taskId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    if (!taskId || !Types.ObjectId.isValid(taskId)) {
      return res.status(404).json({
        message: 'Tarefa não encontrada.',
      });
    }

    const task = await Task.findOneAndDelete({
      _id: taskId,
      userId: req.userId,
    });

    if (!task) {
      return res.status(404).json({
        message: 'Tarefa não encontrada.',
      });
    }

    return res.status(204).send();
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: 'Erro ao excluir tarefa.',
    });
  }
}

export async function reorderTasks(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) return res.status(401).json({ message: "Usuário não autenticado." });

    const { taskIds } = reorderTasksSchema.parse(req.body);
    if (new Set(taskIds).size !== taskIds.length || taskIds.some((id) => !Types.ObjectId.isValid(id))) {
      return res.status(400).json({ message: "Ordem de tarefas inválida." });
    }

    const count = await Task.countDocuments({ userId: req.userId, _id: { $in: taskIds } });
    if (count !== taskIds.length) return res.status(404).json({ message: "Uma ou mais tarefas não foram encontradas." });

    await Task.bulkWrite(taskIds.map((id, position) => ({
      updateOne: { filter: { _id: id, userId: req.userId }, update: { $set: { position } } },
    })));

    return res.status(204).send();
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ message: "Ordem de tarefas inválida." });
    console.error(error);
    return res.status(500).json({ message: "Erro ao reordenar tarefas." });
  }
}

export async function getTaskById(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) {
      return res.status(401).json({
        message: "Usuário não autenticado.",
      });
    }

    const taskId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    if (!taskId || !Types.ObjectId.isValid(taskId)) {
      return res.status(404).json({
        message: "Tarefa não encontrada.",
      });
    }

    const task = await Task.findOne({
      _id: taskId,
      userId: req.userId,
    });

    if (!task) {
      return res.status(404).json({
        message: "Tarefa não encontrada.",
      });
    }

    return res.json({ task });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Erro ao buscar tarefa.",
    });
  }
}

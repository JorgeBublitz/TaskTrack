import { Router } from "express";
import {
  createTask,
  deleteTask,
  getTaskById,
  listTasks,
  reorderTasks,
  updateTask,
} from "../controllers/taskController";
import { requireAuth } from "../middlewares/authMiddleware";

const taskRoutes = Router();

taskRoutes.post("/", requireAuth, createTask);
taskRoutes.get("/", requireAuth, listTasks);
taskRoutes.patch("/reorder", requireAuth, reorderTasks);
taskRoutes.get("/:id", requireAuth, getTaskById);
taskRoutes.patch("/:id", requireAuth, updateTask);
taskRoutes.delete("/:id", requireAuth, deleteTask);

export default taskRoutes;

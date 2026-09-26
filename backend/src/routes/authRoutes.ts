import { Router } from "express";
import { getProfile, login, register, updateProfile } from "../controllers/authController";
import { requireAuth } from "../middlewares/authMiddleware";

const authRoutes = Router();

authRoutes.post("/register", register);
authRoutes.post("/login", login);
authRoutes.get("/profile", requireAuth, getProfile);
authRoutes.patch("/profile", requireAuth, updateProfile);

export default authRoutes;

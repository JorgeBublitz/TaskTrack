import { Router } from "express";
import rateLimit from "express-rate-limit";
import { getProfile, login, register, updateProfile } from "../controllers/authController";
import { requireAuth } from "../middlewares/authMiddleware";

const authRoutes = Router();

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: process.env.NODE_ENV === "test" ? 1000 : 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Muitas tentativas de autenticação. Tente novamente mais tarde." },
});

authRoutes.post("/register", authRateLimiter, register);
authRoutes.post("/login", authRateLimiter, login);
authRoutes.get("/profile", requireAuth, getProfile);
authRoutes.patch("/profile", requireAuth, updateProfile);

export default authRoutes;

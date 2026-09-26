import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export interface AuthRequest extends Request {
  userId?: string;
}

export function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return res.status(401).json({
      message: "Token de autenticação não fornecido.",
    });
  }

  const token = authorization.replace("Bearer ", "");

  try {
    const payload = jwt.verify(token, env.jwtSecret);

    if (typeof payload === "string" || !payload.sub) {
      return res.status(401).json({
        message: "Token inválido.",
      });
    }

    req.userId = payload.sub;
    next();
  } catch {
    return res.status(401).json({
      message: "Token inválido ou expirado.",
    });
  }
}

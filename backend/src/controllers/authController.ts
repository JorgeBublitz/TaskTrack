import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env";
import type { AuthRequest } from "../middlewares/authMiddleware";
import { User } from "../models/User";
import { loginSchema, registerSchema, updateProfileSchema } from "../schemas/authSchema";

export async function register(req: Request, res: Response) {
  try {
    const data = registerSchema.parse(req.body);

    const existingUser = await User.findOne({
      email: data.email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Este e-mail já está em uso.",
      });
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const user = await User.create({
      name: data.name,
      email: data.email,
      passwordHash,
    });

    return res.status(201).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        message: "Dados de cadastro inválidos.",
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Erro ao criar usuário.",
    });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const data = loginSchema.parse(req.body);

    const user = await User.findOne({
      email: data.email.toLowerCase(),
    }).select("+passwordHash");

    if (!user) {
      return res.status(401).json({
        message: "E-mail ou senha incorretos.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      data.password,
      user.passwordHash,
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "E-mail ou senha incorretos.",
      });
    }

    const token = jwt.sign({}, env.jwtSecret, {
      subject: user.id,
      expiresIn: "7d",
    });

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        message: "Dados de login inválidos.",
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Erro ao fazer login.",
    });
  }
}

export async function getProfile(req: AuthRequest, res: Response) {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        message: "Usuário não encontrado.",
      });
    }

    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Erro ao buscar usuário.",
    });
  }
}

export async function updateProfile(req: AuthRequest, res: Response) {
  try {
    const data = updateProfileSchema.parse(req.body);
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: "Usuário não encontrado." });
    }

    if (data.email && data.email.toLowerCase() !== user.email) {
      const emailInUse = await User.exists({ email: data.email.toLowerCase() });
      if (emailInUse) {
        return res.status(409).json({ message: "Este e-mail já está em uso." });
      }
      user.email = data.email.toLowerCase();
    }

    if (data.name !== undefined) user.name = data.name;
    await user.save();

    return res.json({
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Dados de perfil inválidos." });
    }

    console.error(error);
    return res.status(500).json({ message: "Erro ao atualizar o perfil." });
  }
}

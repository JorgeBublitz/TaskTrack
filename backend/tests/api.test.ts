import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import app from "../src/app";
import { Task } from "../src/models/Task";
import { User } from "../src/models/User";

const MONGODB_URI =
  process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/tasktrack_test";

async function registerAndLogin(email: string, name: string) {
  await request(app)
    .post("/api/auth/register")
    .send({ name, email, password: "Password123!" })
    .expect(201);

  const loginRes = await request(app)
    .post("/api/auth/login")
    .send({ email, password: "Password123!" })
    .expect(200);

  return loginRes.body.token as string;
}

describe("TaskTrack API — Auth, CRUD & Anti-IDOR Integration", () => {
  beforeAll(async () => {
    await mongoose.connect(MONGODB_URI);
  });

  beforeEach(async () => {
    await Task.deleteMany({});
    await User.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.disconnect();
  });

  it("GET /health retorna ok e headers de segurança", async () => {
    const res = await request(app).get("/health").expect(200);
    expect(res.body).toEqual({ status: "ok" });
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });

  it("rejeita registro duplicado com 409 e senha inválida no login com 401", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ name: "Alice", email: "alice@example.com", password: "Password123!" })
      .expect(201);

    await request(app)
      .post("/api/auth/register")
      .send({ name: "Alice 2", email: "alice@example.com", password: "Password123!" })
      .expect(409);

    await request(app)
      .post("/api/auth/login")
      .send({ email: "alice@example.com", password: "WrongPassword!" })
      .expect(401);
  });

  it("protege /api/auth/profile e permite ler/atualizar perfil autenticado", async () => {
    await request(app).get("/api/auth/profile").expect(401);

    const token = await registerAndLogin("bob@example.com", "Bob");
    const profileRes = await request(app)
      .get("/api/auth/profile")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    expect(profileRes.headers["cache-control"]).toBe("no-store");
    expect(profileRes.body.user.email).toBe("bob@example.com");

    const updated = await request(app)
      .patch("/api/auth/profile")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Bob Silva" })
      .expect(200);

    expect(updated.body.user.name).toBe("Bob Silva");
  });

  it("executa CRUD completo e reordenação de tarefas", async () => {
    const token = await registerAndLogin("carol@example.com", "Carol");

    const t1 = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Configurar CI", priority: "high", tags: ["devops"] })
      .expect(201);

    const t2 = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Escrever testes", priority: "medium", tags: ["qa"] })
      .expect(201);

    const id1 = t1.body.task._id as string;
    const id2 = t2.body.task._id as string;

    await request(app)
      .patch("/api/tasks/reorder")
      .set("Authorization", `Bearer ${token}`)
      .send({ taskIds: [id2, id1] })
      .expect(204);

    const listRes = await request(app)
      .get("/api/tasks")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    expect(listRes.body.tasks.map((t: { _id: string }) => t._id)).toEqual([id2, id1]);

    await request(app)
      .patch(`/api/tasks/${id1}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "done" })
      .expect(200);

    await request(app)
      .delete(`/api/tasks/${id1}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(204);
  });

  it("garante isolamento multi-usuário (anti-IDOR) entre usuários diferentes", async () => {
    const tokenA = await registerAndLogin("usera@example.com", "User A");
    const tokenB = await registerAndLogin("userb@example.com", "User B");

    const created = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ title: "Tarefa privada de A", priority: "high" })
      .expect(201);

    const taskIdA = created.body.task._id as string;

    // User B não pode ler, alterar, reordenar ou excluir a tarefa de User A
    await request(app)
      .get(`/api/tasks/${taskIdA}`)
      .set("Authorization", `Bearer ${tokenB}`)
      .expect(404);

    await request(app)
      .patch(`/api/tasks/${taskIdA}`)
      .set("Authorization", `Bearer ${tokenB}`)
      .send({ title: "Hackeado" })
      .expect(404);

    await request(app)
      .delete(`/api/tasks/${taskIdA}`)
      .set("Authorization", `Bearer ${tokenB}`)
      .expect(404);

    await request(app)
      .patch("/api/tasks/reorder")
      .set("Authorization", `Bearer ${tokenB}`)
      .send({ taskIds: [taskIdA] })
      .expect(404);
  });
});

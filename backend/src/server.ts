import app from "./app";
import { connectDatabase } from "./config/database";
import { env } from "./config/env";

async function startServer() {
  await connectDatabase();

  app.listen(env.port, () => {
    console.log(`API disponível em http://localhost:${env.port}`);
  });
}

startServer().catch((error) => {
  console.error("Erro ao iniciar o servidor:", error);
  process.exit(1);
});

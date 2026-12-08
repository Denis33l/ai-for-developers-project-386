import Fastify, { type FastifyInstance } from "fastify";

export type BuildAppOptions = {
  logger?: boolean;
};

export function buildApp(options: BuildAppOptions = {}): FastifyInstance {
  const app = Fastify({ logger: options.logger ?? false });

  app.get("/api/health", async () => ({ status: "ok" as const }));

  return app;
}

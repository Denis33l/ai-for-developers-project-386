import Fastify, { type FastifyError, type FastifyInstance } from "fastify";

import { routeNotFoundError, validationError } from "./errors.js";
import { registerBookingRoutes } from "./routes/bookings.js";
import { registerMeetingTypeRoutes } from "./routes/meeting-types.js";
import { registerSlotRoutes } from "./routes/slots.js";
import { createStore } from "./store.js";

export type BuildAppOptions = {
  logger?: boolean;
};

export function buildApp(options: BuildAppOptions = {}): FastifyInstance {
  const app = Fastify({ logger: options.logger ?? false });
  const store = createStore();

  app.setErrorHandler((error: FastifyError, _request, reply) => {
    if (error.statusCode === 400) {
      return reply.status(400).send(validationError());
    }

    return reply.send(error);
  });

  app.setNotFoundHandler((_request, reply) => {
    return reply.status(404).send(routeNotFoundError());
  });

  app.get("/api/health", async () => ({ status: "ok" as const }));

  registerMeetingTypeRoutes(app, store);
  registerSlotRoutes(app, store);
  registerBookingRoutes(app, store);

  return app;
}

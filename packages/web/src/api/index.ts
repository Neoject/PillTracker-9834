import { Hono } from "hono";
import { cors } from "hono/cors";
import { auth } from "./auth";
import { authMiddleware } from "./middleware/auth";
import { medications } from "./routes/medications";
import { schedules } from "./routes/schedules";
import { intakeLogs } from "./routes/intake-logs";

const app = new Hono()
  .use(cors({ origin: (origin) => origin ?? "*", credentials: true, exposeHeaders: ["set-auth-token"] }))
  .on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw))
  .basePath("api")
  .use("*", authMiddleware)
  .get("/health", (c) => c.json({ status: "ok" }, 200))
  .route("/medications", medications)
  .route("/schedules", schedules)
  .route("/intake-logs", intakeLogs);

export type AppType = typeof app;
export default app;

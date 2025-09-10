import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import v1 from "./api/v1/routes/index.ts";

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:3001"],
    credentials: true,
  })
);

app.use("/api/v1", v1);
app.get("/health", (_req, res) => res.json({ ok: true }));

export default app;

import { Router } from "express";
import {
  googleStart,
  googleCallback,
  me,
  logout,
  setRole,
} from "../../controllers/auth/google.controller.ts";

const r = Router();

r.get("/google", googleStart);
r.get("/google/callback", googleCallback);
r.get("/me", me);
r.post("/role", setRole); 
r.post("/logout", logout);

// (optional) debug
r.get("/debug", (req, res) => res.json({ cookies: req.cookies, origin: req.headers.origin }));

export default r;

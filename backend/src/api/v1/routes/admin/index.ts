import { Router } from "express";
import { adminLogin, adminLogout } from "../../../controllers/admin/admin.auth.controller";

const r = Router();

// POST /api/v1/admin/auth/login
r.post("/login", adminLogin);

// POST /api/v1/admin/auth/logout
r.post("/logout", adminLogout);

export default r;

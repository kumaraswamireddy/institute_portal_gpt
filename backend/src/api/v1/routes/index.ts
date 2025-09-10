import { Router } from "express";
import authRoutes from "./auth/google_auth_routes.ts";                       // Google OAuth, /auth/me, etc.
import studentAuthRoutes from "./auth/student_auth_routes.ts";  // new
import instituteAuthRoutes from "./auth/institute_auth_routes.ts"; // new

const v1 = Router();

v1.use("/auth", authRoutes);         // /api/v1/auth/...
v1.use("/student", studentAuthRoutes);     // /api/v1/student/profile
v1.use("/institute", instituteAuthRoutes); // /api/v1/institute/profile

export default v1;

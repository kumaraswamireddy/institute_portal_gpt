import { Router } from "express";
import {
  updateStudentProfile,
  getStudentMe,
} from "../../controllers/auth/student_auth.controller.ts";

const r = Router();

/**
 * Student auth/profile routes
 */
r.patch("/profile", updateStudentProfile);
r.get("/me", getStudentMe);

export default r;


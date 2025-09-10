import { Router } from "express";
import {
  updateInstituteOwnerProfile,
  getInstituteMe,
} from "../../controllers/auth/institute_auth.controller.ts";

const r = Router();

r.patch("/profile", updateInstituteOwnerProfile);
r.get("/me", getInstituteMe);

export default r;

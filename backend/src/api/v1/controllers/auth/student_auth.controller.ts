import type { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { readRefresh } from "./google.controller.ts"; // NOTE: .ts extension for ESM

const prisma = new PrismaClient();

/**
 * GET /api/v1/student/me
 * Reads the current student's row by google sub from the refresh cookie.
 * Works with plural Prisma model `students` (snake_case columns).
 */
export async function getStudentMe(req: Request, res: Response) {
  const p = readRefresh(req);
  if (!p) return res.status(401).json({ error: "unauthenticated" });

  const Students = (prisma as any).students;
  if (!Students) {
    const available = Object.keys(prisma as any).filter((k) => !k.startsWith("$"));
    return res.status(500).json({
      error: "prisma_model_not_found",
      tried: ["students"],
      availableModels: available,
    });
  }

  const student = await Students.findFirst({
    where: { stu_google_id: String(p.sub) },
  });

  if (!student) return res.status(404).json({ error: "not_found" });
  return res.json({ student });
}

/**
 * PATCH /api/v1/student/profile
 * body: { fullName?: string, mobileNo: string }
 * Prefills name from Google if not provided.
 * Stores Google picture into students.stu_profile_picture_url
 */
export async function updateStudentProfile(req: Request, res: Response) {
  const p = readRefresh(req);
  if (!p) return res.status(401).json({ error: "unauthenticated" });

  const { fullName, mobileNo } = (req.body ?? {}) as {
    fullName?: string;
    mobileNo?: string;
  };
  if (!mobileNo) return res.status(400).json({ error: "missing_fields" });

  const Students = (prisma as any).students;
  if (!Students) {
    const available = Object.keys(prisma as any).filter((k) => !k.startsWith("$"));
    return res.status(500).json({
      error: "prisma_model_not_found",
      tried: ["students"],
      availableModels: available,
    });
  }

  try {
    const student = await Students.upsert({
      where: { stu_google_id: String(p.sub) }, // must be unique in DB
      update: {
        stu_full_name: fullName ?? (p.displayName as string | undefined),
        stu_mobile_no: mobileNo,
        stu_email: String(p.email),
        stu_profile_picture_url: (p.avatarUrl as string | undefined) ?? undefined,
      },
      create: {
        stu_google_id: String(p.sub),
        stu_email: String(p.email),
        stu_full_name: fullName ?? (p.displayName as string) ?? "",
        stu_mobile_no: mobileNo,
        stu_profile_picture_url: (p.avatarUrl as string | undefined) ?? undefined,
      },
    });

    return res.json({ ok: true, student });
  } catch (e) {
    console.error("updateStudentProfile error", e);
    return res.status(500).json({ error: "server_error" });
  }
}

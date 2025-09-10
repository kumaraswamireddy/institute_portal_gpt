import type { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { readRefresh } from "./google.controller.ts";

const prisma = new PrismaClient();


export async function getInstituteMe(req: Request, res: Response) {
  const p = readRefresh(req);
  if (!p) return res.status(401).json({ error: "unauthenticated" });

  const Owners = (prisma as any).institute_owners;
  const Institutes = (prisma as any).institutes;

  if (!Owners || !Institutes) {
    const available = Object.keys(prisma as any).filter((k) => !k.startsWith("$"));
    return res.status(500).json({
      error: "prisma_model_not_found",
      tried: ["institute_owners", "institutes"],
      availableModels: available,
    });
  }

  const owner = await Owners.findFirst({
    where: { owner_google_id: String(p.sub) },
    select: { owner_id: true, owner_full_name: true, owner_email: true, owner_profile_picture_url: true },
  });
  if (!owner) return res.status(404).json({ error: "not_found" });

  const institute = await Institutes.findFirst({
    where: { inst_owner_id: owner.owner_id },
    select: { inst_institute_id: true, inst_name: true },
  });

  res.json({ owner, institute });
}

// Get plural delegates produced by your current schema
function owners(tx?: PrismaClient) {
  return ((tx ?? prisma) as any).institute_owners;
}
function institutes(tx?: PrismaClient) {
  return ((tx ?? prisma) as any).institutes;
}

/**
 * PATCH /api/v1/institute/profile
 * body: { ownerFullName?: string, ownerMobileNo: string, instituteName: string }
 *
 * - Upserts the owner into `institute_owners` (owner_* columns)
 * - Creates/updates a single institute for that owner in `institutes` (inst_* columns)
 * - Uses Google info from refresh cookie
 */
export async function updateInstituteOwnerProfile(req: Request, res: Response) {
  const p = readRefresh(req);
  if (!p) return res.status(401).json({ error: "unauthenticated" });

  const { ownerFullName, ownerMobileNo, instituteName } = (req.body ?? {}) as {
    ownerFullName?: string;
    ownerMobileNo?: string;
    instituteName?: string;
  };

  if (!ownerMobileNo || !instituteName) {
    return res.status(400).json({ error: "missing_fields" });
  }

  const Owners = owners();
  const Institutes = institutes();
  if (!Owners || !Institutes) {
    const available = Object.keys(prisma as any).filter((k) => !k.startsWith("$"));
    return res.status(500).json({
      error: "prisma_model_not_found",
      tried: ["institute_owners", "institutes"],
      availableModels: available,
      hint: "Ensure prisma schema models are named `institute_owners` and `institutes` or map/rename them.",
    });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const TX_Owners = owners(tx);
      const TX_Institutes = institutes(tx);

      // 1) Upsert owner (owner_* only). owner_google_id is UNIQUE in your schema.
      const owner = await TX_Owners.upsert({
        where: { owner_google_id: String(p.sub) },
        update: {
          owner_full_name: ownerFullName ?? (p.displayName as string | undefined),
          owner_mobile_no: ownerMobileNo,
          owner_email: String(p.email),
          owner_profile_picture_url: (p.avatarUrl as string | undefined) ?? undefined,
        },
        create: {
          owner_google_id: String(p.sub),
          owner_email: String(p.email),
          owner_full_name: ownerFullName ?? (p.displayName as string) ?? "",
          owner_mobile_no: ownerMobileNo,
          owner_profile_picture_url: (p.avatarUrl as string | undefined) ?? undefined,
        },
      });

      // 2) Create/update one institute for this owner (inst_* columns)
      const existing = await TX_Institutes.findFirst({
        where: { inst_owner_id: owner.owner_id },
        select: { inst_institute_id: true },
      });

      const institute = existing
        ? await TX_Institutes.update({
            where: { inst_institute_id: existing.inst_institute_id },
            data: { inst_name: instituteName },
          })
        : await TX_Institutes.create({
            data: {
              inst_owner_id: owner.owner_id, // FK → institute_owners.owner_id
              inst_name: instituteName,
              // optionally: inst_profile_picture_url: (p.avatarUrl as string | undefined) ?? undefined,
            },
          });

      return { owner, institute };
    });

    return res.json({ ok: true, owner: result.owner, institute: result.institute });
  } catch (e) {
    console.error("updateInstituteOwnerProfile error", e);
    return res.status(500).json({ error: "server_error" });
  }
}

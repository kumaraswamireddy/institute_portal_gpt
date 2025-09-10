import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { prisma } from "../../utils/db";
import { z } from "zod";

const r = Router();
r.use(requireAuth);

r.get("/favorites", async (req, res, next) => {
  try {
    const userId = (req as any).user.sub as string;
    const student = await prisma.student.findFirst({ where: { email: (await prisma.user.findUnique({ where: { id: userId } }))?.email }});
    if (!student) return res.json({ data: [] });

    const favs = await prisma.favorite.findMany({
      where: { studentId: student.id },
      include: { institute: { select: { id: true, name: true, city: true } } },
    });
    res.json({ data: favs });
  } catch (e) { next(e); }
});

const favBody = z.object({ instituteId: z.string().uuid() });
r.post("/favorites", async (req, res, next) => {
  try {
    const userId = (req as any).user.sub as string;
    const student = await prisma.student.findFirst({ where: { email: (await prisma.user.findUnique({ where: { id: userId } }))?.email }});
    if (!student) return res.status(400).json({ error: "Student profile missing" });

    const { instituteId } = favBody.parse(req.body);
    await prisma.favorite.create({ data: { studentId: student.id, instituteId } });
    res.status(201).json({ ok: true });
  } catch (e) { next(e); }
});

export default r;

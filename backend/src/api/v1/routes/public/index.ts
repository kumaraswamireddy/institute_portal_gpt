// backend/src/routes/public/index.ts
import { Router } from "express";
import { prisma } from "../../utils/prisma";
const router = Router();

// List institutes (simple pagination/filter)
router.get("/institutes", async (req, res) => {
  const { q, city, page = "1", size = "10" } = req.query as any;
  const skip = (parseInt(page) - 1) * parseInt(size);
  const take = parseInt(size);

  const where: any = {};
  if (city) where.city = String(city);
  if (q) where.name = { contains: String(q), mode: "insensitive" };

  const [items, total] = await Promise.all([
    prisma.institute.findMany({
      where, skip, take,
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, city: true, state: true, status: true },
    }),
    prisma.institute.count({ where }),
  ]);

  res.json({ items, total, page: Number(page), size: Number(size) });
});

// Institute details
router.get("/institutes/:id", async (req, res) => {
  const { id } = req.params;
  const institute = await prisma.institute.findUnique({
    where: { id },
    include: { courses: { take: 8, orderBy: { createdAt: "desc" } } },
  });
  if (!institute) return res.status(404).json({ error: "Not found" });
  res.json(institute);
});

export default router;

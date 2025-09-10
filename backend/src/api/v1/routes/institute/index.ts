// backend/src/routes/institute/index.ts
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../utils/prisma";
import { requireAuth } from "../../middleware/auth";

const router = Router();
router.use(requireAuth); // require login for all below

// In real app, you'd authorize owner vs admin vs teacher etc.

const UpsertInstituteSchema = z.object({
  name: z.string().min(2),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  description: z.string().optional(),
});
router.post("/", async (req, res, next) => {
  try {
    // You might link ownerId = req.user.sub <-> InstituteOwner if you have that flow
    const data = UpsertInstituteSchema.parse(req.body);
    const institute = await prisma.institute.create({ data });
    res.status(201).json(institute);
  } catch (e) { next(e); }
});

const CourseSchema = z.object({
  instituteId: z.string().uuid(),
  title: z.string().min(2),
  description: z.string().optional(),
  mrp: z.number().nonnegative().optional(),
  offerPrice: z.number().nonnegative().optional(),
  durationWeeks: z.number().int().nonnegative().optional(),
  mode: z.string().optional(), // online/offline/hybrid
});
router.post("/courses", async (req, res, next) => {
  try {
    const data = CourseSchema.parse({
      ...req.body,
      mrp: req.body.mrp ? Number(req.body.mrp) : undefined,
      offerPrice: req.body.offerPrice ? Number(req.body.offerPrice) : undefined,
      durationWeeks: req.body.durationWeeks ? Number(req.body.durationWeeks) : undefined,
    });
    const course = await prisma.course.create({ data });
    res.status(201).json(course);
  } catch (e) { next(e); }
});

router.get("/:id/courses", async (req, res) => {
  const { id } = req.params;
  const courses = await prisma.course.findMany({
    where: { instituteId: id },
    orderBy: { createdAt: "desc" },
  });
  res.json(courses);
});

export default router;

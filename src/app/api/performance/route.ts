import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { calculateKpiScoreAndGrade } from "@/lib/hrm-calc";
import { logAudit } from "@/lib/audit";

const evalSchema = z.object({
  mode: z.literal("KPI"),
  employeeId: z.string().min(1),
  periodLabel: z.string().min(2),
  strengths: z.string().optional().nullable(),
  improvements: z.string().optional().nullable(),
  items: z
    .array(
      z.object({
        catalogId: z.string().min(1),
        weightPercent: z.coerce.number().min(0),
        maxScore: z.coerce.number().positive(),
        score: z.coerce.number().min(0),
        comment: z.string().optional().nullable(),
      })
    )
    .min(1),
});

const trainingSchema = z.object({
  mode: z.literal("TRAINING"),
  employeeId: z.string().min(1),
  catalogId: z.string().min(1),
  trainingDate: z.string().min(8),
  completionDate: z.string().optional().nullable(),
  provider: z.string().optional().nullable(),
  status: z.enum(["ENROLLED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]).default("ENROLLED"),
  score: z.coerce.number().optional().nullable(),
  certificateNo: z.string().optional().nullable(),
  cost: z.coerce.number().min(0).default(0),
  note: z.string().optional().nullable(),
});

export async function GET() {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER", "EMPLOYEE"]);
  if ("error" in authRes) return authRes.error;
  const isEmp = authRes.user.role === "EMPLOYEE" && authRes.user.employeeId;

  const [evaluations, trainings] = await Promise.all([
    prisma.performanceEvaluation.findMany({
      where: {
        organizationId: authRes.org.id,
        ...(isEmp ? { employeeId: authRes.user.employeeId! } : {}),
      },
      include: {
        employee: { include: { department: true, position: true } },
        items: { include: { catalog: true } },
      },
      orderBy: { evaluatedAt: "desc" },
    }),
    prisma.trainingRecord.findMany({
      where: {
        organizationId: authRes.org.id,
        ...(isEmp ? { employeeId: authRes.user.employeeId! } : {}),
      },
      include: {
        employee: { include: { department: true } },
        catalog: true,
      },
      orderBy: { trainingDate: "desc" },
    }),
  ]);

  return NextResponse.json({ evaluations, trainings });
}

export async function POST(req: Request) {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER"]);
  if ("error" in authRes) return authRes.error;
  try {
    const raw = await req.json();
    if (raw.mode === "KPI") {
      const parsed = evalSchema.parse(raw);
      const { totalScore, grade } = calculateKpiScoreAndGrade(parsed.items);
      const count = await prisma.performanceEvaluation.count();
      const evalNo = `KPI-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

      const created = await prisma.performanceEvaluation.create({
        data: {
          organizationId: authRes.org.id,
          evalNo,
          employeeId: parsed.employeeId,
          periodLabel: parsed.periodLabel.trim(),
          evaluatorName: authRes.user.name ?? authRes.user.email ?? "Manager",
          totalScore,
          grade,
          strengths: parsed.strengths || null,
          improvements: parsed.improvements || null,
          items: {
            create: parsed.items.map((it) => ({
              catalogId: it.catalogId,
              weightPercent: it.weightPercent,
              maxScore: it.maxScore,
              score: it.score,
              comment: it.comment || null,
            })),
          },
        },
      });
      await logAudit({
        organizationId: authRes.org.id,
        userId: authRes.user.id,
        action: "CREATE_KPI_EVAL",
        entity: "PerformanceEvaluation",
        entityId: created.id,
        details: { evalNo, totalScore, grade },
      });
      return NextResponse.json({ data: created }, { status: 201 });
    }

    const parsed = trainingSchema.parse(raw);
    const created = await prisma.trainingRecord.create({
      data: {
        organizationId: authRes.org.id,
        employeeId: parsed.employeeId,
        catalogId: parsed.catalogId,
        trainingDate: new Date(parsed.trainingDate),
        completionDate: parsed.completionDate ? new Date(parsed.completionDate) : null,
        provider: parsed.provider || null,
        status: parsed.status,
        score: parsed.score || null,
        certificateNo: parsed.certificateNo || null,
        cost: parsed.cost,
        note: parsed.note || null,
      },
    });
    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: "CREATE_TRAINING",
      entity: "TrainingRecord",
      entityId: created.id,
    });
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}

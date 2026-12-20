import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

const assignSchema = z.object({
  mode: z.literal("ASSIGN"),
  employeeId: z.string().min(1),
  welfareTypeId: z.string().min(1),
  customAmount: z.coerce.number().optional().nullable(),
  note: z.string().optional().nullable(),
});

const claimSchema = z.object({
  mode: z.literal("CLAIM"),
  employeeId: z.string().optional(),
  welfareTypeId: z.string().min(1),
  amount: z.coerce.number().positive(),
  description: z.string().min(2),
  receiptRef: z.string().optional().nullable(),
});

const patchSchema = z.object({
  id: z.string().min(1),
  decision: z.enum(["APPROVED", "REJECTED"]),
  rejectReason: z.string().optional().nullable(),
});

export async function GET() {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER", "EMPLOYEE"]);
  if ("error" in authRes) return authRes.error;
  const isEmp = authRes.user.role === "EMPLOYEE" && authRes.user.employeeId;

  const [assignments, claims] = await Promise.all([
    prisma.employeeWelfare.findMany({
      where: {
        employee: {
          organizationId: authRes.org.id,
          ...(isEmp ? { id: authRes.user.employeeId! } : {}),
        },
      },
      include: {
        employee: { select: { id: true, code: true, firstName: true, lastName: true } },
        welfareType: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.welfareClaim.findMany({
      where: {
        organizationId: authRes.org.id,
        ...(isEmp ? { employeeId: authRes.user.employeeId! } : {}),
      },
      include: {
        employee: { include: { department: true } },
        welfareType: true,
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return NextResponse.json({ assignments, claims });
}

export async function POST(req: Request) {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER", "EMPLOYEE"]);
  if ("error" in authRes) return authRes.error;

  try {
    const raw = await req.json();
    if (raw.mode === "ASSIGN") {
      if (authRes.user.role !== "ADMIN") {
        return NextResponse.json({ error: "ສະເພາະ HR Admin ເທົ່ານັ້ນ" }, { status: 403 });
      }
      const parsed = assignSchema.parse(raw);
      const assigned = await prisma.employeeWelfare.upsert({
        where: {
          employeeId_welfareTypeId: {
            employeeId: parsed.employeeId,
            welfareTypeId: parsed.welfareTypeId,
          },
        },
        update: {
          customAmount: parsed.customAmount || null,
          isActive: true,
          note: parsed.note || null,
        },
        create: {
          employeeId: parsed.employeeId,
          welfareTypeId: parsed.welfareTypeId,
          customAmount: parsed.customAmount || null,
          isActive: true,
          note: parsed.note || null,
        },
      });
      await logAudit({
        organizationId: authRes.org.id,
        userId: authRes.user.id,
        action: "ASSIGN_WELFARE",
        entity: "EmployeeWelfare",
        entityId: assigned.id,
      });
      return NextResponse.json({ data: assigned }, { status: 201 });
    }

    // CLAIM submission with annual limit check
    const parsed = claimSchema.parse(raw);
    const empId =
      authRes.user.role === "EMPLOYEE"
        ? authRes.user.employeeId
        : parsed.employeeId || authRes.user.employeeId;
    if (!empId) return NextResponse.json({ error: "ກະລຸນາເລືອກພະນັກງານ" }, { status: 400 });

    const wfType = await prisma.welfareType.findUnique({ where: { id: parsed.welfareTypeId } });
    if (!wfType) return NextResponse.json({ error: "ບໍ່ພົບປະເພດສະຫວັດດີການ" }, { status: 404 });

    const year = new Date().getFullYear();
    const maxLimit = Number(wfType.maxAnnualLimit);
    if (maxLimit > 0) {
      const existingClaims = await prisma.welfareClaim.findMany({
        where: {
          employeeId: empId,
          welfareTypeId: wfType.id,
          status: { in: ["PENDING", "APPROVED"] },
          claimDate: { gte: new Date(year, 0, 1), lt: new Date(year + 1, 0, 1) },
        },
      });
      const usedAmount = existingClaims.reduce((sum, c) => sum + Number(c.amount), 0);
      if (usedAmount + parsed.amount > maxLimit) {
        return NextResponse.json(
          {
            error: `ເກີນວົງເງິນສະຫວັດດີການປະຈຳປີ (ສິດສູງສຸດ ${maxLimit.toLocaleString()}, ໃຊ້ແລ້ວ ${usedAmount.toLocaleString()})`,
          },
          { status: 400 }
        );
      }
    }

    const count = await prisma.welfareClaim.count();
    const claimNo = `WFC-${year}-${String(count + 1).padStart(4, "0")}`;

    const created = await prisma.welfareClaim.create({
      data: {
        organizationId: authRes.org.id,
        claimNo,
        employeeId: empId,
        welfareTypeId: wfType.id,
        amount: parsed.amount,
        description: parsed.description.trim(),
        receiptRef: parsed.receiptRef || null,
        status: "PENDING",
      },
    });

    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: "CREATE_WELFARE_CLAIM",
      entity: "WelfareClaim",
      entityId: created.id,
      details: { claimNo, amount: parsed.amount },
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  const authRes = await requireApiAuth(["ADMIN", "MANAGER"]);
  if ("error" in authRes) return authRes.error;
  try {
    const parsed = patchSchema.parse(await req.json());
    const updated = await prisma.welfareClaim.update({
      where: { id: parsed.id },
      data: {
        status: parsed.decision,
        approvedById: authRes.user.id,
        approvedAt: new Date(),
        rejectReason: parsed.decision === "REJECTED" ? parsed.rejectReason || "ບໍ່ອະນຸມັດ" : null,
      },
    });
    await logAudit({
      organizationId: authRes.org.id,
      userId: authRes.user.id,
      action: `WELFARE_${parsed.decision}`,
      entity: "WelfareClaim",
      entityId: updated.id,
    });
    return NextResponse.json({ data: updated });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}

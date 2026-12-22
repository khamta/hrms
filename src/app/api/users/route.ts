import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

const createUserSchema = z.object({
  name: z.string().trim().min(1, "ກະລຸນາລະບຸຊື່ຜູ້ໃຊ້"),
  email: z.string().trim().email("ຮູບແບບອີເມວບໍ່ຖືກຕ້ອງ"),
  password: z.string().min(6, "ລະຫັດຜ່ານຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ"),
  role: z.enum(["ADMIN", "MANAGER", "EMPLOYEE"]).default("EMPLOYEE"),
  organizationId: z.string().optional().nullable(),
  employeeId: z.string().optional().nullable(),
  isActive: z.boolean().optional().default(true),
});

const updateUserSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1, "ກະລຸນາລະບຸຊື່ຜູ້ໃຊ້"),
  email: z.string().trim().email("ຮູບແບບອີເມວບໍ່ຖືກຕ້ອງ"),
  password: z.string().optional().nullable(),
  role: z.enum(["ADMIN", "MANAGER", "EMPLOYEE"]),
  organizationId: z.string().optional().nullable(),
  employeeId: z.string().optional().nullable(),
  isActive: z.boolean().optional().default(true),
});

const patchUserSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("toggle_active"),
    id: z.string().min(1),
    isActive: z.boolean(),
  }),
  z.object({
    action: z.literal("reset_password"),
    id: z.string().min(1),
    password: z.string().min(6, "ລະຫັດຜ່ານໃໝ່ຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ"),
  }),
]);

const userSelect = {
  id: true,
  organizationId: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  organization: {
    select: {
      id: true,
      code: true,
      nameLo: true,
      nameEn: true,
    },
  },
  employee: {
    select: {
      id: true,
      code: true,
      firstName: true,
      lastName: true,
      email: true,
      organizationId: true,
      department: { select: { name: true } },
      position: { select: { name: true } },
    },
  },
} as const;

export async function GET(req: Request) {
  const authRes = await requireApiAuth(["ADMIN"]);
  if ("error" in authRes) return authRes.error;

  const url = new URL(req.url);
  const scope = url.searchParams.get("scope") ?? "all";

  const where =
    scope === "org"
      ? { OR: [{ organizationId: authRes.org.id }, { organizationId: null }] }
      : {};

  const [users, organizations, employees] = await Promise.all([
    prisma.user.findMany({
      where,
      select: userSelect,
      orderBy: [{ role: "asc" }, { createdAt: "desc" }],
    }),
    prisma.organization.findMany({
      where: { isActive: true },
      select: { id: true, code: true, nameLo: true, nameEn: true },
      orderBy: [{ isDefault: "desc" }, { code: "asc" }],
    }),
    prisma.employee.findMany({
      select: {
        id: true,
        code: true,
        firstName: true,
        lastName: true,
        email: true,
        userId: true,
        organizationId: true,
        department: { select: { name: true } },
      },
      orderBy: [{ code: "asc" }],
    }),
  ]);

  return NextResponse.json({
    data: users,
    meta: {
      currentUserId: authRes.user.id,
      activeOrgId: authRes.org.id,
      organizations,
      employees,
    },
  });
}

export async function POST(req: Request) {
  const authRes = await requireApiAuth(["ADMIN"]);
  if ("error" in authRes) return authRes.error;

  try {
    const body = await req.json();
    const parsed = createUserSchema.parse(body);
    const normalizedEmail = parsed.email.toLowerCase();
    const orgId = parsed.organizationId?.trim() || authRes.org.id;
    const empId = parsed.employeeId?.trim() || null;

    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json(
        { error: "ອີເມວນີ້ມີໃນລະບົບແລ້ວ (Email already exists)" },
        { status: 400 }
      );
    }

    if (empId) {
      const emp = await prisma.employee.findUnique({
        where: { id: empId },
        select: { id: true, userId: true },
      });
      if (!emp) {
        return NextResponse.json(
          { error: "ບໍ່ພົບຂໍ້ມູນພະນັກງານທີ່ເລືອກ" },
          { status: 400 }
        );
      }
      if (emp.userId) {
        return NextResponse.json(
          { error: "ພະນັກງານຄົນນີ້ຖືກເຊື່ອມຕໍ່ກັບບັນຊີຜູ້ໃຊ້ອື່ນແລ້ວ" },
          { status: 400 }
        );
      }
    }

    const passwordHash = await bcrypt.hash(parsed.password, 10);

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: parsed.name,
          email: normalizedEmail,
          password: passwordHash,
          role: parsed.role,
          organizationId: orgId,
          isActive: parsed.isActive ?? true,
        },
        select: userSelect,
      });

      if (empId) {
        await tx.employee.update({
          where: { id: empId },
          data: { userId: user.id },
        });
      }

      return tx.user.findUniqueOrThrow({
        where: { id: user.id },
        select: userSelect,
      });
    });

    await logAudit({
      organizationId: created.organizationId ?? authRes.org.id,
      userId: authRes.user.id,
      action: "CREATE",
      entity: "User",
      entityId: created.id,
      details: {
        email: created.email,
        role: created.role,
        organizationId: created.organizationId,
        employeeId: empId,
      },
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json(
        { error: e.issues[0]?.message ?? "ຂໍ້ມູນບໍ່ຖືກຕ້ອງ" },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  const authRes = await requireApiAuth(["ADMIN"]);
  if ("error" in authRes) return authRes.error;

  try {
    const body = await req.json();
    const parsed = updateUserSchema.parse(body);
    const normalizedEmail = parsed.email.toLowerCase();
    const orgId = parsed.organizationId?.trim() || null;
    const empId = parsed.employeeId?.trim() || null;
    const newPassword = parsed.password?.trim() || "";

    if (newPassword && newPassword.length < 6) {
      return NextResponse.json(
        { error: "ລະຫັດຜ່ານໃໝ່ຕ້ອງມີຢ່າງໜ້ອຍ 6 ຕົວອັກສອນ" },
        { status: 400 }
      );
    }

    const target = await prisma.user.findUnique({
      where: { id: parsed.id },
      include: { employee: { select: { id: true } } },
    });
    if (!target) {
      return NextResponse.json({ error: "ບໍ່ພົບຜູ້ໃຊ້ງານ" }, { status: 404 });
    }

    // Prevent self-demotion or self-deactivation
    if (target.id === authRes.user.id) {
      if (!parsed.isActive) {
        return NextResponse.json(
          { error: "ບໍ່ສາມາດປິດໃຊ້ງານບັນຊີຂອງຕົນເອງໄດ້" },
          { status: 400 }
        );
      }
      if (parsed.role !== "ADMIN") {
        return NextResponse.json(
          { error: "ບໍ່ສາມາດຫຼຸດສິດ ADMIN ຂອງບັນຊີຕົນເອງໄດ້" },
          { status: 400 }
        );
      }
    }

    // Ensure at least one active ADMIN remains
    if (target.role === "ADMIN" && target.isActive && (parsed.role !== "ADMIN" || !parsed.isActive)) {
      const activeAdmins = await prisma.user.count({
        where: { role: "ADMIN", isActive: true },
      });
      if (activeAdmins <= 1) {
        return NextResponse.json(
          { error: "ຕ້ອງມີບັນຊີ ADMIN ທີ່ໃຊ້ງານຢູ່ຢ່າງໜ້ອຍ 1 ບັນຊີໃນລະບົບ" },
          { status: 400 }
        );
      }
    }

    if (normalizedEmail !== target.email) {
      const duplicate = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: { id: true },
      });
      if (duplicate) {
        return NextResponse.json(
          { error: "ອີເມວນີ້ຖືກໃຊ້ງານແລ້ວ" },
          { status: 400 }
        );
      }
    }

    if (empId) {
      const emp = await prisma.employee.findUnique({
        where: { id: empId },
        select: { id: true, userId: true },
      });
      if (!emp) {
        return NextResponse.json(
          { error: "ບໍ່ພົບຂໍ້ມູນພະນັກງານທີ່ເລືອກ" },
          { status: 400 }
        );
      }
      if (emp.userId && emp.userId !== target.id) {
        return NextResponse.json(
          { error: "ພະນັກງານຄົນນີ້ຖືກເຊື່ອມຕໍ່ກັບບັນຊີຜູ້ໃຊ້ອື່ນແລ້ວ" },
          { status: 400 }
        );
      }
    }

    const passwordHash = newPassword ? await bcrypt.hash(newPassword, 10) : undefined;

    const updated = await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: target.id },
        data: {
          name: parsed.name,
          email: normalizedEmail,
          role: parsed.role,
          organizationId: orgId,
          isActive: parsed.isActive,
          ...(passwordHash ? { password: passwordHash } : {}),
        },
      });

      const currentEmpId = target.employee?.id ?? null;
      if (currentEmpId && currentEmpId !== empId) {
        await tx.employee.update({
          where: { id: currentEmpId },
          data: { userId: null },
        });
      }
      if (empId && empId !== currentEmpId) {
        await tx.employee.update({
          where: { id: empId },
          data: { userId: target.id },
        });
      }

      return tx.user.findUniqueOrThrow({
        where: { id: target.id },
        select: userSelect,
      });
    });

    await logAudit({
      organizationId: updated.organizationId ?? authRes.org.id,
      userId: authRes.user.id,
      action: "UPDATE",
      entity: "User",
      entityId: updated.id,
      details: {
        email: updated.email,
        role: updated.role,
        isActive: updated.isActive,
        passwordChanged: Boolean(passwordHash),
        employeeId: empId,
      },
    });

    return NextResponse.json({ data: updated });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json(
        { error: e.issues[0]?.message ?? "ຂໍ້ມູນບໍ່ຖືກຕ້ອງ" },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  const authRes = await requireApiAuth(["ADMIN"]);
  if ("error" in authRes) return authRes.error;

  try {
    const parsed = patchUserSchema.parse(await req.json());
    const target = await prisma.user.findUnique({
      where: { id: parsed.id },
      select: { id: true, email: true, role: true, isActive: true, organizationId: true },
    });

    if (!target) {
      return NextResponse.json({ error: "ບໍ່ພົບຜູ້ໃຊ້ງານ" }, { status: 404 });
    }

    if (parsed.action === "toggle_active") {
      if (target.id === authRes.user.id && !parsed.isActive) {
        return NextResponse.json(
          { error: "ບໍ່ສາມາດປິດໃຊ້ງານບັນຊີຂອງຕົນເອງໄດ້" },
          { status: 400 }
        );
      }

      if (target.role === "ADMIN" && target.isActive && !parsed.isActive) {
        const activeAdmins = await prisma.user.count({
          where: { role: "ADMIN", isActive: true },
        });
        if (activeAdmins <= 1) {
          return NextResponse.json(
            { error: "ຕ້ອງມີບັນຊີ ADMIN ທີ່ໃຊ້ງານຢູ່ຢ່າງໜ້ອຍ 1 ບັນຊີໃນລະບົບ" },
            { status: 400 }
          );
        }
      }

      const updated = await prisma.user.update({
        where: { id: target.id },
        data: { isActive: parsed.isActive },
        select: userSelect,
      });

      await logAudit({
        organizationId: target.organizationId ?? authRes.org.id,
        userId: authRes.user.id,
        action: "UPDATE",
        entity: "User",
        entityId: target.id,
        details: { email: target.email, isActive: parsed.isActive },
      });

      return NextResponse.json({ data: updated });
    }

    // reset_password
    const passwordHash = await bcrypt.hash(parsed.password, 10);
    await prisma.user.update({
      where: { id: target.id },
      data: { password: passwordHash },
    });

    await logAudit({
      organizationId: target.organizationId ?? authRes.org.id,
      userId: authRes.user.id,
      action: "RESET_PASSWORD",
      entity: "User",
      entityId: target.id,
      details: { email: target.email },
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json(
        { error: e.issues[0]?.message ?? "ຂໍ້ມູນບໍ່ຖືກຕ້ອງ" },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const authRes = await requireApiAuth(["ADMIN"]);
  if ("error" in authRes) return authRes.error;

  const id = new URL(req.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  if (id === authRes.user.id) {
    return NextResponse.json(
      { error: "ບໍ່ສາມາດລຶບບັນຊີທີ່ກຳລັງເຂົ້າສູ່ລະບົບຢູ່ໄດ້" },
      { status: 400 }
    );
  }

  const target = await prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, role: true, isActive: true, organizationId: true },
  });
  if (!target) {
    return NextResponse.json({ error: "ບໍ່ພົບຜູ້ໃຊ້ງານ" }, { status: 404 });
  }

  if (target.role === "ADMIN" && target.isActive) {
    const activeAdmins = await prisma.user.count({
      where: { role: "ADMIN", isActive: true },
    });
    if (activeAdmins <= 1) {
      return NextResponse.json(
        { error: "ບໍ່ສາມາດລຶບບັນຊີ ADMIN ຄົນສຸດທ້າຍຂອງລະບົບໄດ້" },
        { status: 400 }
      );
    }
  }

  await prisma.user.delete({ where: { id } });

  await logAudit({
    organizationId: target.organizationId ?? authRes.org.id,
    userId: authRes.user.id,
    action: "DELETE",
    entity: "User",
    entityId: id,
    details: { email: target.email, role: target.role },
  });

  return NextResponse.json({ ok: true });
}

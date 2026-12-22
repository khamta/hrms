import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import type { Role } from "@prisma/client";
import { BASE_PATH } from "@/config/base-path";
import { prisma } from "./prisma";

const COOKIE_PATH = BASE_PATH || "/";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      employeeId?: string | null;
      organizationId?: string | null;
      departmentId?: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    role: Role;
    employeeId?: string | null;
    organizationId?: string | null;
    departmentId?: string | null;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  // ແຍກຊື່ ແລະ path ຂອງຄຸກກີ້ສະເພາະ HRMS ບໍ່ໃຫ້ຊົນກັບລະບົບອື່ນເທິງໂດເມນ/IP ດຽວກັນ (ເຊັ່ນ /lty, /lty-online, /soukstore)
  cookies: {
    sessionToken: {
      name: "hrms.session-token",
      options: { path: COOKIE_PATH },
    },
    callbackUrl: {
      name: "hrms.callback-url",
      options: { path: COOKIE_PATH },
    },
    csrfToken: {
      name: "hrms.csrf-token",
      options: { path: COOKIE_PATH },
    },
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email =
          typeof credentials?.email === "string"
            ? credentials.email.trim().toLowerCase()
            : "";
        const password =
          typeof credentials?.password === "string" ? credentials.password : "";

        if (!email || !password) return null;

        const user = await prisma.user.findUnique({
          where: { email },
          include: {
            employee: {
              select: { id: true, organizationId: true, departmentId: true },
            },
          },
        });

        if (!user || !user.password || !user.isActive) return null;

        const valid = await bcrypt.compare(password, user.password);
        if (!valid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          employeeId: user.employee?.id ?? null,
          organizationId: user.organizationId ?? user.employee?.organizationId ?? null,
          departmentId: user.employee?.departmentId ?? null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.employeeId = user.employeeId ?? null;
        token.organizationId = user.organizationId ?? null;
        token.departmentId = user.departmentId ?? null;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
        session.user.role = (token.role as Role) ?? "EMPLOYEE";
        session.user.employeeId = (token.employeeId as string | null) ?? null;
        session.user.organizationId = (token.organizationId as string | null) ?? null;
        session.user.departmentId = (token.departmentId as string | null) ?? null;
      }
      return session;
    },
  },
});

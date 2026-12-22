"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, ScanLine } from "lucide-react";
import { withBasePath } from "@/config/base-path";
import { Button, Card, Input, Label } from "@/components/ui/primitives";
import { useI18n } from "@/i18n/client";

export default function LoginPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);

    if (res?.error) {
      setError(t("auth.invalid"));
      return;
    }
    router.push("/");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#172554] via-[#1E3A8A] to-slate-900 p-4">
      <Card className="w-full max-w-md overflow-hidden border-0 shadow-2xl">
        <div className="bg-[#172554] px-6 py-7 text-center text-white border-b-4 border-[#D97706]">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl shadow-lg ring-2 ring-amber-400/50">
            <img
              src={withBasePath("/icons/icon-192x192.png")}
              alt="HRMS Logo"
              className="h-full w-full object-cover"
            />
          </div>
          <h1 className="text-xl font-bold tracking-tight">HRMS</h1>
          <p className="mt-1 text-xs text-blue-200">{t("app.name")}</p>
          <p className="text-[11px] text-amber-300 mt-0.5">{t("app.subtitle")}</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div>
            <Label htmlFor="email">{t("auth.email")}</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                id="email"
                type="email"
                placeholder="name@company.com"
                className="pl-9"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="password">{t("auth.password")}</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                className="pl-9"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? t("common.loading") : t("auth.signIn")}
          </Button>

          <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
            <span className="text-slate-500">ໜ້າຈໍ Kiosk ໜ້າຫ້ອງການ:</span>
            <Link
              href="/kiosk"
              className="inline-flex items-center gap-1 font-semibold text-[#D97706] hover:underline"
            >
              <ScanLine className="h-3.5 w-3.5" /> ເປີດ Kiosk ສະແກນບັດ
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}

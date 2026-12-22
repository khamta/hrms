import { withBasePath } from "@/config/base-path";

export function BrandLogo({
  compact = false,
  dark = true,
  orgName,
}: {
  compact?: boolean;
  dark?: boolean;
  orgName?: string;
}) {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#172554] ring-1 ring-amber-400/40 shadow-sm">
        <img
          src={withBasePath("/icons/icon-192x192.png")}
          alt="HRMS Logo"
          className="h-full w-full object-cover"
        />
      </div>
      {!compact && (
        <div className="flex flex-col leading-tight min-w-0">
          <span
            className={`truncate text-sm font-bold tracking-tight ${
              dark ? "text-white" : "text-slate-900"
            }`}
          >
            HRMS
          </span>
          <span
            className={`truncate text-[11px] font-medium ${
              dark ? "text-blue-200" : "text-slate-500"
            }`}
          >
            {orgName ?? "Multi-Org HR Platform"}
          </span>
        </div>
      )}
    </div>
  );
}

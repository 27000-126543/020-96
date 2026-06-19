import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardCheck,
  Users2,
  Bell,
  Search,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useQcStore } from "@/store/useQcStore";

const navItems = [
  { to: "/", label: "评估完整度", icon: LayoutDashboard },
  { to: "/compare", label: "医生习惯对比", icon: Users2 },
];

export const AppHeader = () => {
  const loc = useLocation();
  const auditCount = useQcStore((s) => s.auditCaseIds.length);
  const isAuditPage = loc.pathname.startsWith("/case/");

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
      <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center gap-8">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center text-white shadow-sm">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <div className="text-[15px] font-semibold text-slate-800 tracking-tight">
              全口咬合评估质控
            </div>
            <div className="text-[11px] text-slate-500">雅康口腔连锁 · 运营质控中心</div>
          </div>
        </div>

        <nav className="flex items-center gap-1 ml-2">
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = to === "/" ? loc.pathname === "/" : loc.pathname.startsWith(to);
            return (
              <NavLink
                key={to}
                to={to}
                className={cn(
                  "relative px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors",
                  active
                    ? "text-brand-700 bg-brand-50"
                    : "text-slate-600 hover:text-slate-800 hover:bg-slate-100"
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
                {active && (
                  <span className="absolute left-3 right-3 -bottom-[17px] h-0.5 rounded-full bg-brand-600" />
                )}
              </NavLink>
            );
          })}
          <NavLink
            to="/"
            className={cn(
              "relative px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors",
              isAuditPage
                ? "text-brand-700 bg-brand-50"
                : "text-slate-600 hover:text-slate-800 hover:bg-slate-100"
            )}
          >
            <ClipboardCheck className="w-4 h-4" />
            抽查清单
            {auditCount > 0 && (
              <span className="ml-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-danger-500 text-white text-[11px] font-semibold">
                {auditCount}
              </span>
            )}
          </NavLink>
        </nav>

        <div className="flex-1" />

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="搜索病例号、患者、医生…"
            className="w-72 h-9 pl-9 pr-3 rounded-lg bg-slate-100 border border-transparent text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-500/20 transition"
          />
        </div>

        <button className="relative w-9 h-9 rounded-lg text-slate-600 hover:bg-slate-100 flex items-center justify-center transition">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-danger-500 ring-2 ring-white" />
        </button>

        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-warn-500 flex items-center justify-center text-white text-sm font-semibold">
            李
          </div>
          <div className="leading-tight pr-1">
            <div className="text-sm font-medium text-slate-800">李主任</div>
            <div className="text-[11px] text-slate-500">运营质控总监</div>
          </div>
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </div>
      </div>
    </header>
  );
};

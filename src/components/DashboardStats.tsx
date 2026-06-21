import React from "react";
import { FileText, CheckCircle2, Clock, XCircle, ArrowUpRight } from "lucide-react";
import { DashboardStats as StatsType } from "../types";

interface Props {
  stats: StatsType;
  role: "hr" | "employee";
  onTabChange?: (tab: string) => void;
}

export const DashboardStats: React.FC<Props> = ({ stats, role, onTabChange }) => {
  const cardItems = [
    {
      title: role === "hr" ? "Total Requests" : "My Requests",
      value: stats.totalRequests,
      sub: "Applied till date",
      icon: <FileText className="w-5 h-5 text-indigo-600" />,
      bg: "bg-indigo-50/70 border-indigo-100",
      textColor: "text-indigo-900",
      accent: "bg-indigo-100/50",
      tab: "leaves"
    },
    {
      title: "Active Pending",
      value: stats.pendingCount,
      sub: "Awaiting decision",
      icon: <Clock className="w-5 h-5 text-amber-600" />,
      bg: "bg-amber-50/70 border-amber-100",
      textColor: "text-amber-950",
      accent: "bg-amber-100/50",
      tab: "leaves"
    },
    {
      title: "Approved requests",
      value: stats.approvedCount,
      sub: "Authorized leaves",
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
      bg: "bg-emerald-50/70 border-emerald-100",
      textColor: "text-emerald-950",
      accent: "bg-emerald-100/50",
      tab: "leaves"
    },
    {
      title: "Rejected requests",
      value: stats.rejectedCount,
      sub: "Declined requests",
      icon: <XCircle className="w-5 h-5 text-rose-600" />,
      bg: "bg-rose-50/70 border-rose-100",
      textColor: "text-rose-950",
      accent: "bg-rose-100/50",
      tab: "leaves"
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cardItems.map((c, idx) => (
        <div
          key={idx}
          onClick={() => onTabChange && onTabChange(c.tab)}
          className={`relative overflow-hidden p-5 border rounded-xl shadow-xs transition-all duration-200 cursor-pointer hover:shadow-md hover:-translate-y-0.5 group ${c.bg}`}
        >
          <div className="flex justify-between items-start mb-3">
            <span className="text-sm font-medium text-slate-500">{c.title}</span>
            <div className={`p-2 rounded-lg ${c.accent}`}>
              {c.icon}
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className={`text-3xl font-bold tracking-tight ${c.textColor}`}>{c.value}</span>
          </div>
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-slate-500 font-medium">{c.sub}</span>
            <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1 group-hover:text-slate-600 transition-colors">
              View <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-linear-to-bl from-slate-200/5 to-transparent rounded-full -mr-6 -mt-6"></div>
        </div>
      ))}
    </div>
  );
};

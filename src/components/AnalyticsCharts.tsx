import React from "react";
import { DashboardStats, LeaveType } from "../types";
import { Calendar, Users, BarChart3, TrendingUp } from "lucide-react";

interface Props {
  stats: DashboardStats;
  role: "hr" | "employee";
}

export const AnalyticsCharts: React.FC<Props> = ({ stats, role }) => {
  // 1. Status Distribution Calculation
  const total = stats.totalRequests || 1;
  const approvedPct = Math.round((stats.approvedCount / total) * 100);
  const pendingPct = Math.round((stats.pendingCount / total) * 100);
  const rejectedPct = Math.round((stats.rejectedCount / total) * 100);

  // 2. Leave Types Breakdown
  const types = Object.keys(stats.leaveTypeDistribution) as LeaveType[];
  const maxTypeValue = Math.max(...(Object.values(stats.leaveTypeDistribution) as number[]), 1);

  // 3. Department Breakdown
  const departments = Object.keys(stats.departmentStats);
  const maxDeptValue = Math.max(
    ...departments.map((d) => stats.departmentStats[d].total),
    1
  );

  // 4. Monthly Line Chart Coordinates (4 months: March, April, May, June 2026)
  const months = ["2026-03", "2026-04", "2026-05", "2026-06"];
  const monthLabels: Record<string, string> = {
    "2026-03": "March",
    "2026-04": "April",
    "2026-05": "May",
    "2026-06": "June",
  };

  const trendData = months.map((m) => {
    const data = stats.monthlyTrends[m] || { total: 0, approved: 0, rejected: 0 };
    return {
      month: monthLabels[m] || m,
      total: data.total,
      approved: data.approved,
      rejected: data.rejected,
    };
  });

  const maxTrendVal = Math.max(...trendData.map((d) => d.total), 4);

  // SVG Line Path Generators
  const width = 500;
  const height = 180;
  const padding = 35;
  const graphWidth = width - padding * 2;
  const graphHeight = height - padding * 2;

  const pointsTotal = trendData.map((d, i) => {
    const x = padding + (i / (trendData.length - 1)) * graphWidth;
    const y = padding + graphHeight - (d.total / maxTrendVal) * graphHeight;
    return { x, y };
  });

  const pointsApproved = trendData.map((d, i) => {
    const x = padding + (i / (trendData.length - 1)) * graphWidth;
    const y = padding + graphHeight - (d.approved / maxTrendVal) * graphHeight;
    return { x, y };
  });

  const linePathTotal = pointsTotal.reduce(
    (acc, p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`),
    ""
  );
  const linePathApproved = pointsApproved.reduce(
    (acc, p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`),
    ""
  );

  return (
    <div className="space-y-6">
      {/* Top row: Status Distribution & Leave Type distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Card 1: Status Distribution */}
        <div className="bg-white p-5 border border-slate-100 rounded-xl shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BarChart3 className="w-5 h-5 text-indigo-500" />
              <h3 className="font-semibold text-slate-800 text-sm">Status Distribution</h3>
            </div>
            <p className="text-xs text-slate-500">Breakdown of current request statuses</p>
          </div>

          <div className="my-6 flex justify-center">
            {/* SVG Donut */}
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <circle
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="2.5"
                />
                
                {stats.totalRequests > 0 ? (
                  <>
                    {/* Approved Circle Segment */}
                    <circle
                      cx="18"
                      cy="18"
                      r="15.915"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2.5"
                      strokeDasharray={`${approvedPct} ${100 - approvedPct}`}
                      strokeDashoffset="0"
                    />
                    {/* Pending Circle Segment */}
                    <circle
                      cx="18"
                      cy="18"
                      r="15.915"
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="2.5"
                      strokeDasharray={`${pendingPct} ${100 - pendingPct}`}
                      strokeDashoffset={`-${approvedPct}`}
                    />
                    {/* Rejected Circle Segment */}
                    <circle
                      cx="18"
                      cy="18"
                      r="15.915"
                      fill="none"
                      stroke="#f43f5e"
                      strokeWidth="2.5"
                      strokeDasharray={`${rejectedPct} ${100 - rejectedPct}`}
                      strokeDashoffset={`-${approvedPct + pendingPct}`}
                    />
                  </>
                ) : null}
              </svg>
              <div className="absolute text-center">
                <span className="text-2xl font-bold text-slate-800">
                  {stats.totalRequests}
                </span>
                <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">
                  Requests
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-slate-600">
            <div className="flex justify-between items-center bg-slate-50 p-1.5 rounded-lg">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                Approved
              </span>
              <span className="font-semibold">{stats.approvedCount} ({stats.totalRequests > 0 ? approvedPct : 0}%)</span>
            </div>
            <div className="flex justify-between items-center bg-slate-50 p-1.5 rounded-lg">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                Pending
              </span>
              <span className="font-semibold">{stats.pendingCount} ({stats.totalRequests > 0 ? pendingPct : 0}%)</span>
            </div>
            <div className="flex justify-between items-center bg-slate-50 p-1.5 rounded-lg">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                Rejected
              </span>
              <span className="font-semibold">{stats.rejectedCount} ({stats.totalRequests > 0 ? rejectedPct : 0}%)</span>
            </div>
          </div>
        </div>

        {/* Card 2: Leave Types Metrics */}
        <div className="bg-white p-5 border border-slate-100 rounded-xl shadow-xs flex flex-col justify-between lg:col-span-2">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="w-5 h-5 text-indigo-500" />
              <h3 className="font-semibold text-slate-800 text-sm">Leave Category Breakdown</h3>
            </div>
            <p className="text-xs text-slate-500">Distribution over Casual, Sick, and Earned leaves</p>
          </div>

          <div className="my-4 space-y-4">
            {types.map((type) => {
              const val = stats.leaveTypeDistribution[type] || 0;
              const typePct = Math.round((val / maxTypeValue) * 100);
              const colorMap = {
                "Casual Leave": { bar: "bg-blue-500", text: "text-blue-700", bg: "bg-blue-50" },
                "Sick Leave": { bar: "bg-sky-500", text: "text-sky-700", bg: "bg-sky-50" },
                "Earned Leave": { bar: "bg-teal-500", text: "text-teal-700", bg: "bg-teal-50" },
              }[type];

              return (
                <div key={type} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-700">{type}</span>
                    <span className="text-slate-500">{val} applied</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${typePct}%` }}
                      className={`h-full rounded-full transition-all duration-500 ease-out ${colorMap.bar}`}
                    />
                  </div>
                  <div className="flex gap-2">
                    <span className={`px-2 py-0.5 text-[10px] font-medium rounded ${colorMap.bg} ${colorMap.text}`}>
                      Avg. {Math.round((val / total) * 100)}% of total
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-[11px] text-slate-400 border-t border-slate-50 pt-2 text-center font-medium">
            Accumulation metrics are updated dynamically from active ledger states.
          </div>
        </div>
      </div>

      {/* Bottom row: Department Wide & Monthly Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Card 3: Monthly Trends line graph */}
        <div className="bg-white p-5 border border-slate-100 rounded-xl shadow-xs">
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="w-5 h-5 text-indigo-500" />
                <h3 className="font-semibold text-slate-800 text-sm">Monthly Leave Activity</h3>
              </div>
              <p className="text-xs text-slate-500">Request load compare: Applied vs Approved</p>
            </div>
            
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1 font-medium text-indigo-600">
                <span className="w-3 h-2 rounded bg-indigo-600 inline-block"></span> Total
              </span>
              <span className="flex items-center gap-1 font-medium text-emerald-600">
                <span className="w-3 h-2 rounded bg-emerald-600 inline-block"></span> Approved
              </span>
            </div>
          </div>

          <div className="relative h-[200px] w-full flex items-end justify-center">
            {/* Real SVG graph */}
            <svg className="w-full h-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
              {/* Horizontal Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                const y = padding + ratio * graphHeight;
                const valueLine = Math.round(maxTrendVal - ratio * maxTrendVal);
                return (
                  <g key={i}>
                    <line
                      x1={padding}
                      y1={y}
                      x2={width - padding}
                      y2={y}
                      stroke="#f1f5f9"
                      strokeWidth="1"
                    />
                    <text
                      x={padding - 5}
                      y={y + 4}
                      fill="#94a3b8"
                      fontSize="9"
                      fontWeight="500"
                      textAnchor="end"
                    >
                      {valueLine}
                    </text>
                  </g>
                );
              })}

              {/* Shaded Area for Total Requests */}
              {pointsTotal.length > 1 && (
                <path
                  d={`M ${pointsTotal[0].x} ${padding + graphHeight} ${linePathTotal} L ${
                    pointsTotal[pointsTotal.length - 1].x
                  } ${padding + graphHeight} Z`}
                  fill="url(#gradTotal)"
                  opacity="0.1"
                />
              )}

              {/* Shaded Area for Approved Requests */}
              {pointsApproved.length > 1 && (
                <path
                  d={`M ${pointsApproved[0].x} ${padding + graphHeight} ${linePathApproved} L ${
                    pointsApproved[pointsApproved.length - 1].x
                  } ${padding + graphHeight} Z`}
                  fill="url(#gradApp)"
                  opacity="0.08"
                />
              )}

              {/* Actual Lines */}
              <path
                d={linePathTotal}
                fill="none"
                stroke="#4f46e5"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d={linePathApproved}
                fill="none"
                stroke="#10b981"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Dots on Coordinates */}
              {pointsTotal.map((p, i) => (
                <circle
                  key={`t-${i}`}
                  cx={p.x}
                  cy={p.y}
                  r="3.5"
                  fill="#ffffff"
                  stroke="#4f46e5"
                  strokeWidth="2.5"
                />
              ))}

              {pointsApproved.map((p, i) => (
                <circle
                  key={`a-${i}`}
                  cx={p.x}
                  cy={p.y}
                  r="3"
                  fill="#ffffff"
                  stroke="#10b981"
                  strokeWidth="2"
                />
              ))}

              {/* X axis labels (Months) */}
              {trendData.map((d, i) => {
                const x = padding + (i / (trendData.length - 1)) * graphWidth;
                return (
                  <text
                    key={`label-${i}`}
                    x={x}
                    y={height - padding + 16}
                    fill="#64748b"
                    fontSize="10"
                    fontWeight="500"
                    textAnchor="middle"
                  >
                    {d.month}
                  </text>
                );
              })}

              {/* Definitions for gradients */}
              <defs>
                <linearGradient id="gradTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4f46e5" />
                  <stop offset="100%" stopColor="#ffffff" />
                </linearGradient>
                <linearGradient id="gradApp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#ffffff" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Card 4: Department-wise analysis (HR specific or departmental summary) */}
        <div className="bg-white p-5 border border-slate-100 rounded-xl shadow-xs">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-5 h-5 text-indigo-500" />
              <h3 className="font-semibold text-slate-800 text-sm">
                {role === "hr" ? "Departmental Leave Load" : "Department Leave Share"}
              </h3>
            </div>
            <p className="text-xs text-slate-500">Distribution over departments in the company</p>
          </div>

          <div className="my-4 space-y-3.5">
            {departments.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No departmental leave requests recorded yet.
              </div>
            ) : (
              departments.map((dept) => {
                const dStats = stats.departmentStats[dept];
                const totalDeptVal = dStats.total;
                const ratio = Math.round((totalDeptVal / maxDeptValue) * 100);

                return (
                  <div key={dept} className="flex items-center gap-4">
                    <div className="w-28 text-xs font-semibold text-slate-600 truncate">
                      {dept}
                    </div>
                    <div className="flex-grow">
                      <div className="h-6 w-full bg-slate-50 border border-slate-100 rounded-md flex overflow-hidden">
                        {/* Approved stack */}
                        {dStats.approved > 0 && (
                          <div
                            style={{ width: `${(dStats.approved / totalDeptVal) * ratio}%` }}
                            className="bg-emerald-500 transition-all duration-300"
                            title={`Approved: ${dStats.approved}`}
                          />
                        )}
                        {/* Pending stack */}
                        {dStats.pending > 0 && (
                          <div
                            style={{ width: `${(dStats.pending / totalDeptVal) * ratio}%` }}
                            className="bg-amber-400 transition-all duration-300"
                            title={`Pending: ${dStats.pending}`}
                          />
                        )}
                        {/* Rejected + Other static remaining load */}
                        {totalDeptVal > dStats.approved + dStats.pending && (
                          <div
                            style={{
                              width: `${
                                ((totalDeptVal - dStats.approved - dStats.pending) / totalDeptVal) *
                                ratio
                              }%`,
                            }}
                            className="bg-rose-400 transition-all duration-300"
                            title={`Rejected: ${totalDeptVal - dStats.approved - dStats.pending}`}
                          />
                        )}
                      </div>
                    </div>
                    <div className="w-10 text-right text-xs font-bold text-slate-700">
                      {totalDeptVal} <span className="text-[10px] text-slate-400 font-normal">rqs</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-center gap-4 text-[10px] text-slate-400 font-medium pt-1.5 border-t border-slate-50 mt-4">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded bg-emerald-500"></span> Approved
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded bg-amber-400"></span> Pending
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded bg-rose-400"></span> Rejected
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

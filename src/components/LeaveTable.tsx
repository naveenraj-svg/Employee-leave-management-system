import React, { useState } from "react";
import { LeaveRequest, LeaveStatus, LeaveType } from "../types";
import { Search, Filter, AlertCircle, CheckCircle, XCircle, Clock, MessageSquarePlus, RefreshCw, Calendar, ArrowUpDown, LayoutGrid, List } from "lucide-react";

interface Props {
  leaves: LeaveRequest[];
  role: "hr" | "employee";
  onStatusUpdate?: (leaveId: string, status: LeaveStatus, remarks: string) => Promise<void>;
  onRefresh?: () => void;
}

export const LeaveTable: React.FC<Props> = ({ leaves, role, onStatusUpdate, onRefresh }) => {
  // Filters, Search & View Toggle
  const [viewMode, setViewMode] = useState<"table" | "board">("board");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchId, setSearchId] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterType, setFilterType] = useState("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  // Approval Dialog State
  const [activeAction, setActiveAction] = useState<{
    leaveId: string;
    employeeName: string;
    actionType: "Approved" | "Rejected";
  } | null>(null);
  const [remarks, setRemarks] = useState("");
  const [loadingAction, setLoadingAction] = useState(false);

  // Departments List derived dynamically
  const uniqueDepts = Array.from(new Set(leaves.map((l) => l.department))).filter(Boolean);

  // Helper for generating avatar colored gradients
  const getAvatarGradient = (id: string, name: string) => {
    const combined = id + name;
    const charCodeSum = combined.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const gradients = [
      "from-indigo-500 to-purple-600 text-white",
      "from-blue-500 to-indigo-600 text-white",
      "from-teal-500 to-emerald-600 text-white",
      "from-violet-500 to-fuchsia-600 text-white",
      "from-cyan-500 to-blue-600 text-white",
      "from-fuchsia-500 to-pink-600 text-white"
    ];
    return gradients[charCodeSum % gradients.length];
  };

  // Filter application
  const filteredLeaves = leaves
    .filter((l) => {
      const matchName = l.employeeName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchId = l.employeeId.toLowerCase().includes(searchId.toLowerCase());
      const matchDept = filterDept === "" || l.department === filterDept;
      const matchStatus = filterStatus === "" || l.status === filterStatus;
      const matchType = filterType === "" || l.leaveType === filterType;
      return matchName && matchId && matchDept && matchStatus && matchType;
    })
    .sort((a, b) => {
      const dateA = new Date(a.appliedDate).getTime();
      const dateB = new Date(b.appliedDate).getTime();
      return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
    });

  const getStatusBadge = (status: LeaveStatus) => {
    switch (status) {
      case "Approved":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
            <CheckCircle className="w-3 h-3 text-emerald-600" />
            Approved
          </span>
        );
      case "Rejected":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-50 text-rose-700 border border-rose-100">
            <XCircle className="w-3 h-3 text-rose-600" />
            Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-50 text-amber-700 border border-amber-100 animate-pulse">
            <Clock className="w-3 h-3 text-amber-500" />
            Pending
          </span>
        );
    }
  };

  const openActionDialog = (leaveId: string, name: string, type: "Approved" | "Rejected") => {
    setActiveAction({ leaveId, employeeName: name, actionType: type });
    setRemarks("");
  };

  const handleActionConfirm = async () => {
    if (!activeAction || !onStatusUpdate) return;
    try {
      setLoadingAction(true);
      await onStatusUpdate(activeAction.leaveId, activeAction.actionType, remarks.trim());
      setActiveAction(null);
    } catch {
      alert("Failed to update leave status. Try again.");
    } finally {
      setLoadingAction(false);
    }
  };

  const getDurationDays = (start: string, end: string) => {
    const s = new Date(start);
    const e = new Date(end);
    const diff = Math.abs(e.getTime() - s.getTime());
    return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
  };

  // Group columns for Kanban board
  const pendingLeaves = filteredLeaves.filter((l) => l.status === "Pending");
  const approvedLeaves = filteredLeaves.filter((l) => l.status === "Approved");
  const rejectedLeaves = filteredLeaves.filter((l) => l.status === "Rejected");

  return (
    <div className="space-y-4">
      
      {/* Filtering & View Toggles Panel */}
      <div className="bg-white p-4 border border-slate-100 rounded-xl shadow-xs">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-3 mb-3 border-b border-slate-50">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-indigo-500" />
            Search, Filters & Layout
          </span>
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Real View Toggle */}
            <div className="bg-slate-100 p-0.5 rounded-lg flex gap-0.5 border border-slate-200">
              <button
                type="button"
                onClick={() => setViewMode("board")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-all ${
                  viewMode === "board"
                    ? "bg-white text-indigo-700 shadow-xs font-bold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Kanban Lanes
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-all ${
                  viewMode === "table"
                    ? "bg-white text-indigo-700 shadow-xs font-bold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <List className="w-3.5 h-3.5" />
                Ledger List
              </button>
            </div>

            <div className="h-4 w-[1px] bg-slate-200 hidden sm:block mx-1"></div>

            {onRefresh && (
              <button
                onClick={onRefresh}
                className="p-1.5 text-slate-500 hover:text-indigo-600 cursor-pointer hover:bg-slate-50 rounded-lg border border-transparent hover:border-slate-100 transition-all"
                title="Refresh Records"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
              className="text-xs font-bold text-slate-650 flex items-center gap-1 hover:text-indigo-650 px-2.5 py-1.5 bg-slate-50 border border-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              {sortOrder === "desc" ? "Latest First" : "Oldest First"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Query Employee name (Only if HR, hide for employee since employee only sees themselves) */}
          {role === "hr" ? (
            <div>
              <label htmlFor="searchNameInput" className="block text-[10px] font-bold text-slate-500 mb-1 tracking-wide uppercase">Employee Name</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  id="searchNameInput"
                  type="text"
                  placeholder="Query name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs font-semibold pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="searchReasonInput" className="block text-[10px] font-bold text-slate-500 mb-1 tracking-wide uppercase">Reason Keyword</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  id="searchReasonInput"
                  type="text"
                  placeholder="Keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs font-semibold pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="searchEmpIdInput" className="block text-[10px] font-bold text-slate-500 mb-1 tracking-wide uppercase">Employee ID</label>
            <input
              id="searchEmpIdInput"
              type="text"
              placeholder="e.g. EMP001"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2 border border-slate-200 rounded-lg text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="filterDeptSelect" className="block text-[10px] font-bold text-slate-500 mb-1 tracking-wide uppercase">Department</label>
            <select
              id="filterDeptSelect"
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2 border border-slate-200 rounded-lg text-slate-700 bg-white"
            >
              <option value="">All Departments</option>
              {uniqueDepts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filterCategorySelect" className="block text-[10px] font-bold text-slate-500 mb-1 tracking-wide uppercase">Category</label>
            <select
              id="filterCategorySelect"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2 border border-slate-200 rounded-lg text-slate-700 bg-white"
            >
              <option value="">All Categories</option>
              <option value="Casual Leave">Casual Leave</option>
              <option value="Sick Leave">Sick Leave</option>
              <option value="Earned Leave">Earned Leave</option>
            </select>
          </div>

          <div>
            <label htmlFor="filterStatusSelect" className="block text-[10px] font-bold text-slate-500 mb-1 tracking-wide uppercase">Decision Status</label>
            <select
              id="filterStatusSelect"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              disabled={viewMode === "board"} // Board is already divided by status!
              className="w-full text-xs font-semibold px-3 py-2 border border-slate-200 rounded-lg text-slate-700 bg-slate-50 disabled:opacity-65"
            >
              {viewMode === "board" ? (
                <option value="">Divided by Lanes</option>
              ) : (
                <>
                  <option value="">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </>
              )}
            </select>
          </div>
        </div>
      </div>

      {/* RENDER MODE: DYNAMIC KANBAN LANES */}
      {viewMode === "board" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Lane 1: PENDING */}
          <div className="bg-slate-50/70 border border-slate-100 rounded-2xl p-4 flex flex-col h-[650px]">
            <div className="flex justify-between items-center pb-3.5 mb-3.5 border-b border-slate-200/50">
              <span className="flex items-center gap-1.5 font-bold text-xs text-amber-700">
                <Clock className="w-4 h-4 text-amber-500" />
                Pending Review
              </span>
              <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-2 py-0.5 rounded-full font-mono">
                {pendingLeaves.length}
              </span>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-3.5 pr-1">
              {pendingLeaves.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center py-12">
                  <CheckCircle className="w-8 h-8 text-slate-350 mb-2" />
                  <p className="text-xs font-bold">Inbox completely clear</p>
                  <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">No requests awaiting endorsement currently.</p>
                </div>
              ) : (
                pendingLeaves.map((l) => (
                  <div key={l.leaveId} className="bg-white border border-slate-100 hover:border-amber-200 p-4 rounded-xl shadow-xs hover:shadow-md transition-all duration-250 group relative">
                    <span className="absolute top-4 right-4 font-mono font-bold text-[9px] text-slate-350">
                      #{l.leaveId}
                    </span>
                    
                    <div className="flex items-start gap-3">
                      <div className={`w-8.5 h-8.5 rounded-lg bg-gradient-to-br ${getAvatarGradient(l.employeeId, l.employeeName)} flex items-center justify-center font-bold text-xs shadow-xs`}>
                        {l.employeeName.split(" ").map((w) => w[0]).join("")}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-xs">{l.employeeName}</h4>
                        <p className="text-[10px] text-slate-400">{l.employeeId} • {l.department}</p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        l.leaveType === "Sick Leave"
                          ? "bg-sky-50 text-sky-800 border border-sky-100/50"
                          : l.leaveType === "Casual Leave"
                          ? "bg-blue-50 text-blue-800 border border-blue-100/50"
                          : "bg-teal-50 text-teal-800 border border-teal-100/50"
                      }`}>
                        {l.leaveType}
                      </span>
                      <span className="bg-indigo-50/50 text-indigo-700 border border-indigo-100/30 px-2 py-0.5 rounded text-[9px] font-mono font-bold">
                        {getDurationDays(l.startDate, l.endDate)} {getDurationDays(l.startDate, l.endDate) === 1 ? "day" : "days"}
                      </span>
                    </div>

                    <div className="mt-3 p-2 bg-slate-50 rounded-lg text-[11px] text-slate-500 font-normal leading-relaxed italic border border-slate-100/50">
                      "{l.reason}"
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-50 flex justify-between items-center gap-2">
                      <div className="text-[9px] text-slate-400 font-medium flex items-center gap-1.5">
                        <Calendar className="w-3 h-3 text-slate-350" />
                        <span>{l.startDate} ~ {l.endDate}</span>
                      </div>
                    </div>

                    {role === "hr" && (
                      <div className="mt-3 pt-1 flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openActionDialog(l.leaveId, l.employeeName, "Rejected")}
                          className="px-3 py-1 cursor-pointer hover:bg-rose-50 text-rose-600 border border-rose-100 font-bold hover:shadow-xs rounded-lg text-[10px] transition-colors"
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => openActionDialog(l.leaveId, l.employeeName, "Approved")}
                          className="px-3 py-1 cursor-pointer bg-emerald-600 hover:bg-emerald-700 text-white font-bold hover:shadow-xs rounded-lg text-[10px] transition-colors"
                        >
                          Approve
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Lane 2: APPROVED */}
          <div className="bg-slate-50/70 border border-slate-100 rounded-2xl p-4 flex flex-col h-[650px]">
            <div className="flex justify-between items-center pb-3.5 mb-3.5 border-b border-slate-200/50">
              <span className="flex items-center gap-1.5 font-bold text-xs text-emerald-700">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                Approved Schedules
              </span>
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full font-mono">
                {approvedLeaves.length}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3.5 pr-1">
              {approvedLeaves.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center py-12">
                  <AlertCircle className="w-8 h-8 text-slate-300 mb-2" />
                  <p className="text-xs font-bold">No active approved slates</p>
                </div>
              ) : (
                approvedLeaves.map((l) => (
                  <div key={l.leaveId} className="bg-white border border-slate-50 p-4 rounded-xl shadow-xs hover:shadow-xs transition-shadow relative">
                    <span className="absolute top-4 right-4 font-mono font-bold text-[9px] text-slate-350">
                      #{l.leaveId}
                    </span>
                    
                    <div className="flex items-start gap-3">
                      <div className={`w-8.5 h-8.5 rounded-lg bg-gradient-to-br ${getAvatarGradient(l.employeeId, l.employeeName)} flex items-center justify-center font-bold text-xs shadow-xs`}>
                        {l.employeeName.split(" ").map((w) => w[0]).join("")}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-xs">{l.employeeName}</h4>
                        <p className="text-[10px] text-slate-450">{l.employeeId} • {l.department}</p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-50 text-emerald-750 border border-emerald-100`}>
                        {l.leaveType}
                      </span>
                      <span className="bg-slate-100 text-slate-750 px-2 py-0.5 rounded text-[9px] font-mono font-bold">
                        {getDurationDays(l.startDate, l.endDate)} {getDurationDays(l.startDate, l.endDate) === 1 ? "day" : "days"}
                      </span>
                    </div>

                    <div className="mt-3 p-2 bg-slate-50 rounded-lg text-[10px] text-slate-400 font-normal truncate leading-relaxed">
                      "{l.reason}"
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-50 flex flex-col gap-1">
                      <div className="text-[9px] text-slate-450 font-bold flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-350" />
                        <span>Duration: {l.startDate} ~ {l.endDate}</span>
                      </div>
                      {l.hrRemarks && (
                        <div className="text-[10px] text-emerald-700 bg-emerald-50/50 p-1.5 border border-emerald-100/50 rounded-md mt-1 italic font-medium leading-normal">
                          <strong className="not-italic text-[9px] text-emerald-800 uppercase tracking-wide block font-extrabold">Office endorsement note:</strong>
                          "{l.hrRemarks}"
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Lane 3: REJECTED & OTHER */}
          <div className="bg-slate-50/70 border border-slate-100 rounded-2xl p-4 flex flex-col h-[650px]">
            <div className="flex justify-between items-center pb-3.5 mb-3.5 border-b border-slate-200/50">
              <span className="flex items-center gap-1.5 font-bold text-xs text-rose-700">
                <XCircle className="w-4 h-4 text-rose-500" />
                Declined / Archived
              </span>
              <span className="bg-rose-100 text-rose-800 text-[10px] font-black px-2 py-0.5 rounded-full font-mono">
                {rejectedLeaves.length}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3.5 pr-1">
              {rejectedLeaves.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center py-12">
                  <AlertCircle className="w-8 h-8 text-slate-300 mb-2" />
                  <p className="text-xs font-bold">No requests categorized here</p>
                </div>
              ) : (
                rejectedLeaves.map((l) => (
                  <div key={l.leaveId} className="bg-white border border-slate-50 p-4 rounded-xl shadow-xs relative">
                    <span className="absolute top-4 right-4 font-mono font-bold text-[9px] text-slate-350">
                      #{l.leaveId}
                    </span>
                    
                    <div className="flex items-start gap-3">
                      <div className={`w-8.5 h-8.5 rounded-lg bg-gradient-to-br ${getAvatarGradient(l.employeeId, l.employeeName)} flex items-center justify-center font-bold text-xs shadow-xs opacity-75`}>
                        {l.employeeName.split(" ").map((w) => w[0]).join("")}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-700 text-xs">{l.employeeName}</h4>
                        <p className="text-[10px] text-slate-400">{l.employeeId} • {l.department}</p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-rose-50 text-rose-750 border border-rose-100">
                        {l.leaveType}
                      </span>
                      <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-[9px] font-mono font-bold">
                        {getDurationDays(l.startDate, l.endDate)} {getDurationDays(l.startDate, l.endDate) === 1 ? "day" : "days"}
                      </span>
                    </div>

                    <div className="mt-3 p-2 bg-slate-50 rounded-lg text-[10px] text-slate-450 truncate leading-relaxed">
                      "{l.reason}"
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-50 flex flex-col gap-1">
                      <div className="text-[9px] text-slate-450 font-medium flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-350" />
                        <span>Dates: {l.startDate} ~ {l.endDate}</span>
                      </div>
                      {l.hrRemarks && (
                        <div className="text-[10px] text-rose-700 bg-rose-50/50 p-1.5 border border-rose-100/50 rounded-md mt-1 italic font-medium leading-normal">
                          <strong className="not-italic text-[9px] text-rose-800 uppercase tracking-wide block font-extrabold">Office decision note:</strong>
                          "{l.hrRemarks}"
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      ) : (
        /* RENDER MODE: CLASSIC DIRECT LEDGER TABLE */
        <div className="bg-white border border-slate-100 rounded-xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[10px] font-bold tracking-wider uppercase">
                  <th className="py-3.5 px-4">Leave ID</th>
                  {role === "hr" && <th className="py-3.5 px-4 border-l border-slate-100/50">Employee</th>}
                  <th className="py-3.5 px-4 border-l border-slate-100/50">Category</th>
                  <th className="py-3.5 px-4 border-l border-slate-100/50">Dates requested</th>
                  <th className="py-3.5 px-4 border-l border-slate-100/50">Duration</th>
                  <th className="py-3.5 px-4 border-l border-slate-100/50 max-w-[200px]">Reason</th>
                  <th className="py-3.5 px-4 border-l border-slate-100/50 text-center">Status</th>
                  <th className="py-3.5 px-4 border-l border-slate-100/50 max-w-[170px]">HR Comments</th>
                  {role === "hr" && <th className="py-3.5 px-4 border-l border-slate-100/50 text-center">Quick Decision</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {filteredLeaves.length === 0 ? (
                  <tr>
                    <td colSpan={role === "hr" ? 9 : 8} className="py-12 text-center text-slate-400 font-medium">
                      <div className="flex flex-col items-center justify-center gap-1.5">
                        <AlertCircle className="w-6 h-6 text-slate-300" />
                        <span>No matching leave request applications found.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredLeaves.map((l) => (
                    <tr key={l.leaveId} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-4 font-mono font-bold text-slate-400">
                        {l.leaveId}
                      </td>
                      
                      {/* HR Column */}
                      {role === "hr" && (
                        <td className="py-4 px-4 border-l border-slate-100/40">
                          <div className="font-semibold text-slate-800">{l.employeeName}</div>
                          <div className="text-[10px] text-slate-400">{l.employeeId} • {l.department}</div>
                        </td>
                      )}

                      <td className="py-4 px-4 border-l border-slate-100/40">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          l.leaveType === "Sick Leave"
                            ? "bg-sky-50 text-sky-800 border border-sky-100/50"
                            : l.leaveType === "Casual Leave"
                            ? "bg-blue-50 text-blue-800 border border-blue-100/50"
                            : "bg-teal-50 text-teal-800 border border-teal-100/50"
                        }`}>
                          {l.leaveType}
                        </span>
                      </td>

                      <td className="py-4 px-4 border-l border-slate-100/40 text-slate-600/90 font-medium">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span>{l.startDate} ~ {l.endDate}</span>
                        </div>
                        <div className="text-[9px] text-slate-400 mt-0.5">Applied: {l.appliedDate}</div>
                      </td>

                      <td className="py-4 px-4 border-l border-slate-100/40 font-mono font-semibold text-indigo-700 text-center">
                        {getDurationDays(l.startDate, l.endDate)} {getDurationDays(l.startDate, l.endDate) === 1 ? "day" : "days"}
                      </td>

                      <td className="py-4 px-4 border-l border-slate-100/40 max-w-[200px] text-slate-500 font-normal leading-relaxed truncate" title={l.reason}>
                        {l.reason}
                      </td>

                      <td className="py-4 px-4 border-l border-slate-100/40 text-center">
                        {getStatusBadge(l.status)}
                      </td>

                      <td className="py-4 px-4 border-l border-slate-100/40 max-w-[170px] text-slate-500 font-normal italic leading-relaxed truncate" title={l.hrRemarks}>
                        {l.hrRemarks ? l.hrRemarks : <span className="text-slate-300 font-semibold not-italic">—</span>}
                      </td>

                      {/* HR actions */}
                      {role === "hr" && (
                        <td className="py-4 px-4 border-l border-slate-100/40 text-center">
                          {l.status === "Pending" ? (
                            <div className="flex justify-center items-center gap-1.5">
                              <button
                                onClick={() => openActionDialog(l.leaveId, l.employeeName, "Approved")}
                                className="px-2 py-1 select-none bg-emerald-600 hover:bg-emerald-700 hover:shadow-xs active:bg-emerald-800 text-white rounded text-[11px] font-bold cursor-pointer transition-all"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => openActionDialog(l.leaveId, l.employeeName, "Rejected")}
                                className="px-2 py-1 select-none bg-rose-600 hover:bg-rose-700 hover:shadow-xs active:bg-rose-800 text-white rounded text-[11px] font-bold cursor-pointer transition-all"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] font-bold text-slate-400">Archived</span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Decision Remarks Dialog Modal overlay */}
      {activeAction && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl border border-slate-100 animate-scale-in">
            <h3 className="font-bold text-slate-800 text-base mb-1.5 flex items-center gap-1.5">
              <MessageSquarePlus className="w-5 h-5 text-indigo-500" />
              Complete Leave Recommendation
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Providing remarks for <strong className="text-slate-800 font-semibold">{activeAction.employeeName}</strong>'s request to set status to{" "}
              <span className={`font-semibold ${activeAction.actionType === "Approved" ? "text-emerald-600" : "text-rose-600"}`}>
                {activeAction.actionType}
              </span>.
            </p>

            <textarea
              id="hrAuditRemarksInput"
              placeholder="Provide context, references, hand-over dependencies or general explanation..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full text-xs font-semibold p-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 mb-4 h-24 resize-none"
            />

            <div className="flex justify-end gap-2.5">
              <button
                onClick={() => setActiveAction(null)}
                className="px-4 py-2 text-slate-500 font-semibold hover:bg-slate-50 rounded-lg text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleActionConfirm}
                disabled={loadingAction}
                className={`px-4 py-2 rounded-lg text-xs text-white font-bold cursor-pointer transition-colors ${
                  activeAction.actionType === "Approved"
                    ? "bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800"
                    : "bg-rose-600 hover:bg-rose-700 active:bg-rose-800"
                } ${loadingAction ? "opacity-75 cursor-wait" : ""}`}
              >
                {loadingAction ? "Processing..." : `Set as ${activeAction.actionType}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

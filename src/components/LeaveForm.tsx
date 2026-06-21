import React, { useState } from "react";
import { Employee, LeaveType } from "../types";
import { Send, FileCheck, HelpCircle, CalendarRange } from "lucide-react";

interface Props {
  user: Employee;
  onSubmit: (leaveData: {
    leaveType: LeaveType;
    startDate: string;
    endDate: string;
    reason: string;
  }) => Promise<void>;
  onSuccessRedirect?: () => void;
}

export const LeaveForm: React.FC<Props> = ({ user, onSubmit, onSuccessRedirect }) => {
  const [leaveType, setLeaveType] = useState<LeaveType>("Casual Leave");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Calculate leave days
  const getLeaveDurationDays = () => {
    if (!startDate || !endDate) return 0;
    const s = new Date(startDate);
    const e = new Date(endDate);
    if (isNaN(s.getTime()) || isNaN(e.getTime())) return 0;
    if (s > e) return 0;
    const diffTime = Math.abs(e.getTime() - s.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // inclusive
    return diffDays;
  };

  const duration = getLeaveDurationDays();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!startDate || !endDate) {
      setError("Please specify both the From Date and To Date.");
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      setError("The 'From Date' cannot be greater than the 'To Date'.");
      return;
    }

    if (!reason || reason.trim().length < 8) {
      setError("Please provide a valid, descriptive reason for leave (minimum 8 characters).");
      return;
    }

    try {
      setLoading(true);
      await onSubmit({
        leaveType,
        startDate,
        endDate,
        reason: reason.trim(),
      });
      
      // Reset form
      setStartDate("");
      setEndDate("");
      setReason("");
      
      if (onSuccessRedirect) {
        onSuccessRedirect();
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || err.message || "Failed to submit leave application.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Instructions & Balances */}
      <div className="space-y-4">
        <div className="bg-white p-5 border border-slate-100 rounded-xl shadow-xs">
          <h3 className="font-semibold text-slate-800 text-sm mb-3 flex items-center gap-1.5">
            <CalendarRange className="w-4 h-4 text-indigo-500" />
            General Guidelines
          </h3>
          <ul className="text-xs text-slate-600 space-y-2.5 list-disc pl-4 font-medium">
            <li>
              Submit requests at least <span className="text-indigo-600 font-semibold">2 days</span> of prior notice for planned Casual leaves.
            </li>
            <li>
              <span className="text-sky-600 font-semibold">Sick leaves</span> can be retrospective, but require proper documentation upon return.
            </li>
            <li>
              Once submitted, status will read <span className="text-amber-500 font-bold">Pending</span>. You will be alerted as soon as the HR reviews it.
            </li>
          </ul>
        </div>

        <div className="bg-indigo-950 text-indigo-100 p-5 rounded-xl shadow-xs relative overflow-hidden">
          <h3 className="font-semibold text-white text-xs uppercase tracking-wider mb-2">Leave Entitlements</h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between border-b border-indigo-800/60 pb-1.5">
              <span>Casual Leave Allocation</span>
              <span className="font-bold text-white">12 Days / Year</span>
            </div>
            <div className="flex justify-between border-b border-indigo-800/60 pb-1.55">
              <span>Sick Leave Allocation</span>
              <span className="font-bold text-white">15 Days / Year</span>
            </div>
            <div className="flex justify-between">
              <span>Earned Leave Allocation</span>
              <span className="font-bold text-white">20 Days / Year</span>
            </div>
          </div>
          <div className="absolute -bottom-6 -right-6 w-20 h-20 bg-indigo-900/30 rounded-full"></div>
        </div>
      </div>

      {/* Actual Form */}
      <div className="bg-white p-6 border border-slate-100 rounded-xl shadow-xs lg:col-span-2">
        <div className="flex items-center gap-2 pb-4 mb-4 border-b border-slate-50">
          <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600">
            <FileCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-base">New Leave Request</h3>
            <p className="text-xs text-slate-400">File an official leave request to the HR office</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3.5 bg-rose-50 border border-rose-100 text-rose-800 text-xs rounded-xl font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Readonly Info Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Employee ID</label>
              <input
                type="text"
                value={user.employeeId}
                disabled
                className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 text-slate-500 border border-slate-100 rounded-lg cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Employee Name</label>
              <input
                type="text"
                value={user.name}
                disabled
                className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 text-slate-500 border border-slate-100 rounded-lg cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Department</label>
              <input
                type="text"
                value={user.department}
                disabled
                className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 text-slate-500 border border-slate-100 rounded-lg cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Leave Type */}
            <div>
              <label htmlFor="leaveTypeSelec" className="block text-xs font-bold text-slate-700 mb-1">Leave Category</label>
              <select
                id="leaveTypeSelec"
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as LeaveType)}
                className="w-full text-xs font-semibold px-3 py-2 border border-slate-200 bg-white text-slate-700 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="Casual Leave">Casual Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Earned Leave">Earned Leave</option>
              </select>
            </div>

            {/* Date Picker 1 */}
            <div>
              <label htmlFor="fromDateInput" className="block text-xs font-bold text-slate-700 mb-1">From Date</label>
              <input
                id="fromDateInput"
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full text-xs font-semibold px-3 py-2 border border-slate-200 rounded-lg text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            {/* Date Picker 2 */}
            <div>
              <label htmlFor="toDateInput" className="block text-xs font-bold text-slate-700 mb-1">To Date</label>
              <input
                id="toDateInput"
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full text-xs font-semibold px-3 py-2 border border-slate-200 rounded-lg text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Duration Summary */}
          {duration > 0 && (
            <div className="p-3 bg-indigo-50 border border-indigo-100/50 rounded-xl flex justify-between items-center text-xs font-semibold text-indigo-900">
              <span className="flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-indigo-500" />
                Requested leave duration:
              </span>
              <span className="bg-indigo-600 text-white px-2.5 py-0.5 rounded-full font-mono font-bold text-[11px]">
                {duration} {duration === 1 ? "Day" : "Days"}
              </span>
            </div>
          )}

          {/* Reason text area */}
          <div>
            <label htmlFor="leaveReasonInput" className="block text-xs font-bold text-slate-700 mb-1">Reason for Leave</label>
            <textarea
              id="leaveReasonInput"
              required
              rows={4}
              placeholder="State a clear, professional reason for requesting leave (e.g. medical appointment, family commitments, house relocation handovers...)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2 border border-slate-200 rounded-lg text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              id="submitLeaveFormBtn"
              type="submit"
              disabled={loading}
              className={`flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 active:bg-indigo-800 transition-colors shadow-xs ${
                loading ? "opacity-75 cursor-wait" : ""
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              {loading ? "Submitting Request..." : "Submit Leave Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

import React, { useState, useEffect, useCallback } from "react";
import { Employee, LeaveRequest, DashboardStats, LeaveStatus, LeaveType } from "./types";
import { ToastContainer, ToastMessage, ToastType } from "./components/Toast";
import { DashboardStats as StatsGrid } from "./components/DashboardStats";
import { AnalyticsCharts } from "./components/AnalyticsCharts";
import { LeaveForm } from "./components/LeaveForm";
import { LeaveTable } from "./components/LeaveTable";
import { EmployeeTable } from "./components/EmployeeTable";
import { ProfileEdit } from "./components/ProfileEdit";
import {
  LayoutDashboard,
  CalendarCheck,
  History,
  Users2,
  PieChart,
  UserCircle,
  LogOut,
  Building2,
  Menu,
  X,
  Lock,
  Mail,
  ShieldAlert,
  Download
} from "lucide-react";

export default function App() {
  // Session State
  const [token, setToken] = useState<string | null>(localStorage.getItem("hr_leave_token"));
  const [user, setUser] = useState<Employee | null>(null);
  const [loadingMe, setLoadingMe] = useState(true);

  // App Navigation & Drawer State
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Data States
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  // Custom Toast Alerts State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Interactive dashboard checklist
  const [checklist, setChecklist] = useState<{ id: string; text: string; done: boolean }[]>([]);

  // Login Form Inputs
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [submittingLogin, setSubmittingLogin] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Helper inside loop to display messages
  const addToast = useCallback((type: ToastType, text: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, text }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // API Call helper
  const apiFetch = useCallback(async (path: string, options: RequestInit = {}) => {
    const currentToken = token || localStorage.getItem("hr_leave_token");
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (currentToken) {
      headers["Authorization"] = `Bearer ${currentToken}`;
    }

    const res = await fetch(path, { ...options, headers });
    
    if (res.status === 401) {
      // Session expired
      localStorage.removeItem("hr_leave_token");
      setToken(null);
      setUser(null);
      throw new Error("Your session has expired. Please log in again.");
    }

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "An unexpected request error occurred.");
    }
    return data;
  }, [token]);

  // Load Dashboard, Leaves and Employees based on role
  const loadWorkspaceData = useCallback(async () => {
    if (!token) return;
    try {
      setLoadingData(true);
      
      // Load current profile
      const profile = await apiFetch("/api/auth/me");
      setUser(profile);

      // Load leaves ledger
      const leavesData = await apiFetch("/api/leaves");
      setLeaves(leavesData);

      // Load precompiled analytics stats
      const statsData = await apiFetch("/api/dashboard/stats");
      setStats(statsData);

      // Load employee profiles only if HR Advisor
      if (profile.role === "hr") {
        const empList = await apiFetch("/api/employees");
        setEmployees(empList);
      }
    } catch (err: any) {
      addToast("error", err.message || "Failed to synchronise enterprise ledger.");
    } finally {
      setLoadingData(false);
    }
  }, [token, apiFetch, addToast]);

  // Verify authenticate user on startup
  useEffect(() => {
    const startupToken = localStorage.getItem("hr_leave_token");
    if (startupToken) {
      apiFetch("/api/auth/me")
        .then((profile) => {
          setUser(profile);
          setToken(startupToken);
        })
        .catch(() => {
          localStorage.removeItem("hr_leave_token");
          setToken(null);
          setUser(null);
        })
        .finally(() => {
          setLoadingMe(false);
        });
    } else {
      setLoadingMe(false);
    }
  }, [apiFetch]);

  // Sync workspace data when token is set/changed
  useEffect(() => {
    if (token) {
      loadWorkspaceData();
    }
  }, [token, loadWorkspaceData]);

  // Synchronize dynamic checklists based on active user role
  useEffect(() => {
    if (!user) return;
    const key = `EL_checklist_${user.role}_${user.employeeId}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        setChecklist(JSON.parse(saved));
        return;
      } catch {}
    }
    
    // Default check-lists representing high-quality UX helpers
    const defaults = user.role === "hr" ? [
      { id: "1", text: "Verify health endorsements for EMP002 sick leave", done: false },
      { id: "2", text: "Review engineering manager rollover documentation", done: false },
      { id: "3", text: "Audit Q2 consolidated regional leave ledger reports", done: true },
      { id: "4", text: "Confirm department backup personnel rosters", done: false },
    ] : [
      { id: "1", text: "Coordinate duty handover with department focal person", done: false },
      { id: "2", text: "Mark out-of-office dates on shared Team Calendar", done: false },
      { id: "3", text: "Draft summary handbook files for coverage backup", done: false },
      { id: "4", text: "Register emergency backup communication details", done: true },
    ];
    setChecklist(defaults);
  }, [user]);

  const toggleChecklistItem = (id: string) => {
    if (!user) return;
    const key = `EL_checklist_${user.role}_${user.employeeId}`;
    const updated = checklist.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    setChecklist(updated);
    localStorage.setItem(key, JSON.stringify(updated));
    addToast("success", "Operational guide checklist updated successfully.");
  };

  const getGreetingDetails = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { label: "Good morning", icon: "🌅", desc: "Enjoy your morning! Live workspace ledger is fully synchronised." };
    if (hour < 17) return { label: "Good afternoon", icon: "☀️", desc: "Hope you are having a productive session. All leave balances are calculated live." };
    return { label: "Good evening", icon: "🌙", desc: "Reviewing schedules before shutdown. Thank you for your leadership." };
  };

  // Quick Sign-in tool triggers
  const handleDemoSignIn = (email: string) => {
    setLoginEmail(email);
    setLoginPassword("password123");
    setLoginError("");
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    
    if (!loginEmail || !loginPassword) {
      setLoginError("Please enter your account email and password.");
      return;
    }

    try {
      setSubmittingLogin(true);
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });

      localStorage.setItem("hr_leave_token", res.token);
      setToken(res.token);
      setUser(res.user);
      addToast("success", `Securely logged in as ${res.user.name}`);
    } catch (err: any) {
      setLoginError(err.message || "Invalid email or security password.");
    } finally {
      setSubmittingLogin(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // safe bypass or custom log
    } finally {
      localStorage.removeItem("hr_leave_token");
      setToken(null);
      setUser(null);
      setLeaves([]);
      setEmployees([]);
      setStats(null);
      setActiveTab("dashboard");
      addToast("info", "Logged out securely. Have a wonderful day!");
    }
  };

  // --- TRANS-ROLE ACTIONS ---

  // Leave Form submission
  const handleApplyLeave = async (leaveData: {
    leaveType: LeaveType;
    startDate: string;
    endDate: string;
    reason: string;
  }) => {
    await apiFetch("/api/leaves", {
      method: "POST",
      body: JSON.stringify(leaveData),
    });
    
    addToast("success", "Leave request launched! Awaiting HR appraisal.");
    await loadWorkspaceData();
  };

  // HR change request status approval/rejection comments
  const handleLeaveStatusUpdate = async (leaveId: string, status: LeaveStatus, remarks: string) => {
    await apiFetch(`/api/leaves/${leaveId}/status`, {
      method: "PUT",
      body: JSON.stringify({ status, hrRemarks: remarks }),
    });

    addToast(
      status === "Approved" ? "success" : "error",
      `Leave request ${leaveId} has been ${status.toLowerCase()} successfully.`
    );
    await loadWorkspaceData();
  };

  // HR Add Employee
  const handleAddEmployee = async (empData: Employee) => {
    await apiFetch("/api/employees", {
      method: "POST",
      body: JSON.stringify(empData),
    });

    addToast("success", `Employee record created: ${empData.name}`);
    await loadWorkspaceData();
  };

  // HR Update Employee
  const handleUpdateEmployee = async (empId: string, empData: Partial<Employee>) => {
    await apiFetch(`/api/employees/${empId}`, {
      method: "PUT",
      body: JSON.stringify(empData),
    });

    addToast("success", `Record for ${empId} has been updated.`);
    await loadWorkspaceData();
  };

  // HR Delete Employee
  const handleDeleteEmployee = async (empId: string) => {
    await apiFetch(`/api/employees/${empId}`, {
      method: "DELETE",
    });

    addToast("info", `Employee record ${empId} deleted successfully.`);
    await loadWorkspaceData();
  };

  // User Profile Settings Updates
  const handleUpdateProfile = async (profileData: {
    name?: string;
    email?: string;
    password?: string;
  }) => {
    const res = await apiFetch("/api/auth/profile", {
      method: "PUT",
      body: JSON.stringify(profileData),
    });

    setUser(res.user);
    addToast("success", "Profile settings saved.");
    await loadWorkspaceData();
  };

  // Print/CSV Reports compiler
  const handleExportCSV = () => {
    if (leaves.length === 0) return;
    
    // Construct simple CSV string
    const headers = ["Leave ID", "Employee ID", "Employee Name", "Department", "Leave Type", "Start Date", "End Date", "Decision Status", "Applied Date", "HR Remarks"];
    const rows = leaves.map(l => [
      l.leaveId,
      l.employeeId,
      l.employeeName,
      l.department,
      l.leaveType,
      l.startDate,
      l.endDate,
      l.status,
      l.appliedDate,
      l.hrRemarks ? l.hrRemarks.replace(/"/g, '""') : ""
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.map(val => `"${val}"`).join(","))].join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Corporate_Leave_Log_${new Date().toISOString().substring(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast("success", "Corporate Leave Ledger downloaded securely as CSV.");
  };

  // Loader spinner layout for boot states
  if (loadingMe) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <div className="relative flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-indigo-600 animate-spin"></div>
        </div>
        <p className="text-xs font-semibold text-slate-500 mt-4 tracking-wider uppercase">
          Verifying Identity...
        </p>
      </div>
    );
  }

  // Auth screen guard layout
  if (!token || !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full flex flex-col gap-6">
          
          {/* Logo container */}
          <div className="text-center">
            <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl mx-auto shadow-indigo-600/20 shadow-xl mb-3 border border-indigo-500/30">
              EL
            </div>
            <h2 className="text-xl font-bold tracking-tight text-slate-800">
              Employee Leave Workspace
            </h2>
            <p className="text-xs text-slate-400 font-semibold tracking-wide">
              Sign in to manage benefits, approvals, and dynamic profiles
            </p>
          </div>

          {/* Form workspace */}
          <div className="bg-white p-7 border border-slate-100 rounded-2xl shadow-xl">
            {loginError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-100/50 text-rose-800 text-xs rounded-xl font-semibold flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label htmlFor="loginEmailInput" className="block text-xs font-bold text-slate-700 mb-1">Corporate Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    id="loginEmailInput"
                    type="email"
                    required
                    placeholder="e.g. hr@company.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full text-xs font-semibold pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 text-slate-800 placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="loginPasswordInput" className="block text-xs font-bold text-slate-700 mb-1">Account Passcode</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    id="loginPasswordInput"
                    type="password"
                    required
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full text-xs font-semibold pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 text-slate-800 placeholder:text-slate-400"
                  />
                </div>
              </div>

              <button
                id="loginBtn"
                type="submit"
                disabled={submittingLogin}
                className="w-full py-2.5 text-xs font-black tracking-wide text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl transition-all cursor-pointer shadow-indigo-600/10 shadow-lg"
              >
                {submittingLogin ? "Verifying Credentials..." : "Authenticate Access Workspace"}
              </button>
            </form>

            {/* Simulated sandbox profiles shortcuts */}
            <div className="border-t border-slate-100 pt-5 mt-5">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 text-center">
                Fill Sandbox Credentials (Demo)
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => handleDemoSignIn("hr@company.com")}
                  className="px-3 py-2 bg-indigo-50 hover:bg-indigo-100/60 border border-indigo-100/40 text-indigo-700 rounded-xl text-left text-xs transition-colors cursor-pointer"
                >
                  <strong className="block font-bold">HR Administrator</strong>
                  <span className="text-[10px] text-indigo-500">sarah@jenkins • hr</span>
                </button>
                <button
                  onClick={() => handleDemoSignIn("johndoe@company.com")}
                  className="px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/40 text-slate-700 rounded-xl text-left text-xs transition-colors cursor-pointer"
                >
                  <strong className="block font-bold">Standard Employee</strong>
                  <span className="text-[10px] text-slate-500">john@doe • engineer</span>
                </button>
              </div>
            </div>
          </div>

          <div className="text-center text-[11px] text-slate-400 font-medium">
            Managed leave schedules, department allocations, & audit logs.
          </div>
        </div>
      </div>
    );
  }

  // Sidebar Items list depending on user authorization
  const sidebarItems = [
    {
      id: "dashboard",
      label: "Main Dashboard",
      icon: <LayoutDashboard className="w-4 h-4" />,
      roles: ["hr", "employee"],
    },
    {
      id: "apply",
      label: "Apply for Leave",
      icon: <CalendarCheck className="w-4 h-4" />,
      roles: ["employee", "hr"], // Let anyone file leaves
    },
    {
      id: "leaves",
      label: user.role === "hr" ? "Manage Requests" : "My Leave History",
      icon: <History className="w-4 h-4" />,
      roles: ["hr", "employee"],
    },
    {
      id: "employees",
      label: "Employee Directory",
      icon: <Users2 className="w-4 h-4" />,
      roles: ["hr"], // Only HR
    },
    {
      id: "analytics",
      label: "Reports & Analytics",
      icon: <PieChart className="w-4 h-4 animate-pulse" />,
      roles: ["hr", "employee"],
    },
    {
      id: "profile",
      label: "My Settings Profile",
      icon: <UserCircle className="w-4 h-4" />,
      roles: ["hr", "employee"],
    },
  ].filter((item) => item.roles.includes(user.role));

  const getCurrentViewTitle = () => {
    switch (activeTab) {
      case "dashboard":
        return "Executive Overview Dashboard";
      case "apply":
        return "Create New Leave Application";
      case "leaves":
        return user.role === "hr" ? "Employee Request Approvals Console" : "Personal Leave History Ledger";
      case "employees":
        return "Corporate Directory and Access Control";
      case "analytics":
        return "Consolidated Leave Analytics Insights";
      case "profile":
        return "Display Profile & Credential Settings";
      default:
        return "Leave Workspace Console";
    }
  };

  // Recent leave requests for the Main Dashboard home route
  const getRecentLeaves = () => {
    // Return first 4 leaves from ledger
    return leaves.slice(0, 4);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row text-slate-800">
      
      {/* Toast Notifications Panel */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      {/* Mobile Top Header (Small layout only) */}
      <header className="md:hidden bg-indigo-950 text-indigo-100 flex justify-between items-center px-4 py-3 border-b border-indigo-900/60 shadow-lg">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-black text-sm text-white border border-indigo-400/40 shadow-md">
            EL
          </div>
          <span className="font-bold text-xs tracking-wide">Workspace</span>
        </div>
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-1 px-2 rounded hover:bg-indigo-900 font-semibold text-xs flex items-center gap-1 bg-indigo-900/40 cursor-pointer"
        >
          {isSidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          Menu
        </button>
      </header>

      {/* Main Left Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-45 h-screen w-64 bg-indigo-950 text-indigo-200 flex flex-col p-5 border-r border-indigo-900/60 justify-between scale-full origin-left transition-transform duration-300 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="space-y-6">
          {/* Logo brand */}
          <div className="hidden md:flex items-center gap-2.5 pb-2 border-b border-indigo-900/40">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-black text-lg text-white border border-indigo-400/40 shadow-xl shadow-indigo-600/10">
              EL
            </div>
            <div>
              <h2 className="font-bold text-white text-sm leading-tight">Leave Manager</h2>
              <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Enterprise Suite</span>
            </div>
          </div>

          {/* User badge */}
          <div className="bg-indigo-900/40 p-3.5 border border-indigo-900/60 rounded-xl shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-bold text-sm">
                {user.name.split(" ").map(w => w[0]).join("")}
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-xs font-bold text-white block truncate leading-snug">{user.name}</span>
                <span className="text-[10px] text-indigo-400 block font-semibold uppercase tracking-wider mt-0.5">{user.role} workspace</span>
              </div>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="space-y-1">
            {sidebarItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    active
                      ? "bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/10"
                      : "hover:bg-indigo-900/50 hover:text-white"
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer info logout */}
        <div className="space-y-3 pt-4 border-t border-indigo-900/40">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-rose-950/40 hover:text-rose-100 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4 text-rose-500" />
            Logout Workspace
          </button>
          
          <div className="text-[10px] text-indigo-500 font-semibold text-center mt-1">
            Build 3.4.1 • React 19 Client
          </div>
        </div>
      </aside>

      {/* Main Workspace Frame panel scrollable */}
      <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-y-auto">
        
        {/* Dynamic header row info */}
        <div className="border-b border-slate-200/50 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Building2 className="w-4.5 h-4.5 text-slate-400" />
              <span className="text-slate-400 hover:text-slate-500 font-medium text-xs cursor-pointer">
                Enterprise Workspace Log
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
              {getCurrentViewTitle()}
            </h1>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            {leaves.length > 0 && (
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-lg border border-slate-200/60 shadow-xs cursor-pointer"
                title="Download current Leave Log ledger as CSV"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV Ledger
              </button>
            )}
            <span className="bg-slate-100 rounded-lg px-2.5 py-1.5 font-mono text-[11px] text-slate-600 block">
              UTC date: 2026-06-19
            </span>
          </div>
        </div>

        {/* Dynamic Body content rendering loader */}
        {loadingData && leaves.length === 0 ? (
          <div className="py-24 text-center text-xs font-medium text-slate-400">
            <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-indigo-600 animate-spin mx-auto mb-3"></div>
            Connecting with enterprise data nodes...
          </div>
        ) : (
          <div>
            
            {/* 1. Main Dashboard view */}
            {activeTab === "dashboard" && stats ? (
              <div className="space-y-6">
                
                {/* Creative Greeting Hero Banner Card */}
                <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-indigo-950 text-white rounded-2xl p-6 relative overflow-hidden shadow-lg border border-indigo-800/20">
                  <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase bg-indigo-500/20 text-indigo-200 border border-indigo-400/20 mb-3">
                        {getGreetingDetails().icon} Corporate Portal Active
                      </span>
                      <h2 className="text-xl md:text-2xl font-black tracking-tight text-white mb-1.5">
                        {getGreetingDetails().label}, {user.name}!
                      </h2>
                      <p className="text-xs text-indigo-200/80 max-w-xl font-medium leading-relaxed">
                        {getGreetingDetails().desc} You are logged in with higher clearance as <strong className="text-white font-bold underline decoration-indigo-400 decoration-2 underline-offset-2">{user.role === "hr" ? "HR Lead Officer" : "Department Associate"}</strong>.
                      </p>
                    </div>
                    <div className="flex items-center gap-3 bg-white/5 backdrop-blur-xs p-3.5 rounded-xl border border-white/10">
                      <div className="text-right">
                        <span className="block text-[10px] text-indigo-300 font-bold uppercase tracking-wider">Department Node</span>
                        <span className="block text-xs text-white font-mono font-bold mt-0.5">{user.department}</span>
                      </div>
                      <div className="h-8 w-[1px] bg-white/10"></div>
                      <div className="text-right">
                        <span className="block text-[10px] text-indigo-300 font-bold uppercase tracking-wider">Assigned ID</span>
                        <span className="block text-xs text-white font-mono font-semibold mt-0.5">{user.employeeId}</span>
                      </div>
                    </div>
                  </div>
                  {/* Backdrop glowing art decoration */}
                  <div className="absolute top-0 right-0 w-80 h-80 bg-radial-gradient from-indigo-500/10 to-transparent rounded-full -mr-20 -mt-20 blur-2xl"></div>
                  <div className="absolute bottom-0 left-1/3 w-60 h-60 bg-radial-gradient from-purple-500/5 to-transparent rounded-full blur-2xl"></div>
                </div>

                {/* Statistics Grid cards */}
                <StatsGrid stats={stats} role={user.role} onTabChange={setActiveTab} />

                {/* Sub row: Quick summary table + category gauge */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left: Recent Activity */}
                  <div className="bg-white p-5 border border-slate-100 rounded-xl shadow-xs lg:col-span-2 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-50">
                        <div>
                          <h4 className="font-bold text-slate-800 text-sm">Recent Active Applications</h4>
                          <p className="text-xs text-slate-400">Latest leaves launched onto the HR ledger</p>
                        </div>
                        <button
                          onClick={() => setActiveTab("leaves")}
                          className="text-xs font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                        >
                          View Ledger
                        </button>
                      </div>

                      {/* Micro table list */}
                      <div className="space-y-2.5">
                        {getRecentLeaves().length === 0 ? (
                          <div className="text-center py-8 text-xs text-slate-400 font-semibold">
                            No active leave requests applied.
                          </div>
                        ) : (
                          getRecentLeaves().map((l) => (
                            <div
                              key={l.leaveId}
                              className="flex items-center justify-between p-3 border border-slate-50 hover:bg-slate-50 rounded-xl text-xs transition-colors"
                            >
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-[11px] text-slate-600">
                                  {l.employeeName.split(" ").map(w => w[0]).join("")}
                                </div>
                                <div>
                                  <div className="font-bold text-slate-800">
                                    {user.role === "hr" ? l.employeeName : l.leaveType}
                                  </div>
                                  <div className="text-[10px] text-slate-400 mt-0.5">
                                    {user.role === "hr" ? `${l.employeeId} • ${l.leaveType}` : `Date: ${l.startDate} ~ ${l.endDate}`}
                                  </div>
                                </div>
                              </div>
                              
                              <div className="text-right">
                                <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full ${
                                  l.status === "Approved"
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-100/50"
                                    : l.status === "Rejected"
                                    ? "bg-rose-50 text-rose-700 border border-rose-100/50"
                                    : "bg-amber-50 text-amber-700 border border-amber-100/50"
                                }`}>
                                  {l.status}
                                </span>
                                <span className="block text-[9px] text-slate-400 mt-1 font-semibold">
                                  {l.appliedDate}
                                </span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-400 font-semibold pt-3 border-t border-slate-50 mt-4">
                      All calculations are updated live according to transaction parameters.
                    </div>
                  </div>

                  {/* Right: Operational Action Board Checklist (Creative interactive replacement) */}
                  <div className="bg-indigo-950 text-indigo-100 p-5 rounded-2xl shadow-xs overflow-hidden flex flex-col justify-between border border-indigo-900/60 relative">
                    <div className="relative z-10">
                      <div className="flex justify-between items-center pb-2 border-b border-indigo-900 mb-3">
                        <div>
                          <h4 className="font-bold text-white text-sm">Operational Checklist</h4>
                          <p className="text-[10px] text-indigo-300">Action items for leave readiness</p>
                        </div>
                        <span className="bg-indigo-800 text-indigo-200 text-[10px] font-black px-2 py-0.5 rounded-full">
                          {checklist.filter(c => c.done).length}/{checklist.length} Done
                        </span>
                      </div>
                      
                      <div className="space-y-2 mt-3.5">
                        {checklist.map((item) => (
                          <label
                            key={item.id}
                            className={`flex items-start gap-2.5 p-2 rounded-xl border transition-all duration-200 cursor-pointer ${
                              item.done
                                ? "bg-indigo-900/30 border-emerald-500/20 text-indigo-300/80"
                                : "bg-indigo-900/10 border-indigo-900/30 text-white hover:bg-white/5"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={item.done}
                              onChange={() => toggleChecklistItem(item.id)}
                              className="mt-0.5 h-3.5 w-3.5 rounded border-indigo-700 bg-indigo-900/40 text-emerald-500 focus:ring-0 cursor-pointer accent-emerald-500"
                            />
                            <span className={`text-[11px] font-semibold leading-tight ${item.done ? "line-through text-indigo-400/70" : ""}`}>
                              {item.text}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="relative z-10 pt-4 mt-4 border-t border-indigo-900/60 text-[10px] text-indigo-300 flex justify-between items-center font-bold">
                      <span>Live Ledger Compliance</span>
                      <span className="text-emerald-400 flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-450 animate-ping"></span>
                        Status: Active
                      </span>
                    </div>
                  </div>

                </div>

              </div>
            ) : null}

            {/* 2. Leave Application workspace */}
            {activeTab === "apply" && (
              <LeaveForm
                user={user}
                onSubmit={handleApplyLeave}
                onSuccessRedirect={() => setActiveTab("leaves")}
              />
            )}

            {/* 3. Leave approvals ledger list */}
            {activeTab === "leaves" && (
              <LeaveTable
                leaves={leaves}
                role={user.role}
                onStatusUpdate={handleLeaveStatusUpdate}
                onRefresh={loadWorkspaceData}
              />
            )}

            {/* 4. Employee corporate directory */}
            {activeTab === "employees" && user.role === "hr" && (
              <EmployeeTable
                employees={employees}
                onAddEmployee={handleAddEmployee}
                onUpdateEmployee={handleUpdateEmployee}
                onDeleteEmployee={handleDeleteEmployee}
              />
            )}

            {/* 5. Reports & Analytics Charts */}
            {activeTab === "analytics" && stats && (
              <AnalyticsCharts stats={stats} role={user.role} />
            )}

            {/* 6. Settings Details profile update */}
            {activeTab === "profile" && (
              <ProfileEdit user={user} onUpdateProfile={handleUpdateProfile} />
            )}

          </div>
        )}

      </main>

    </div>
  );
}

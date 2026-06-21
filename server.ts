import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { Employee, LeaveRequest, DashboardStats, LeaveType, LeaveStatus } from "./src/types";

// Setup storage paths
const DATA_DIR = path.join(process.cwd(), "data");
const EMPLOYEES_FILE = path.join(DATA_DIR, "employees.json");
const LEAVES_FILE = path.join(DATA_DIR, "leaves.json");

// Ensure data directory and files exist with seeded data
function initializeDatabase() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  // Seed default employees if file doesn't exist
  if (!fs.existsSync(EMPLOYEES_FILE)) {
    const defaultEmployees: Employee[] = [
      {
        employeeId: "HR001",
        name: "Sarah Jenkins",
        email: "hr@company.com",
        department: "People Operations",
        designation: "Chief HR Officer",
        role: "hr",
        password: hashPassword("password123")
      },
      {
        employeeId: "EMP001",
        name: "John Doe",
        email: "johndoe@company.com",
        department: "Engineering",
        designation: "Senior Software Engineer",
        role: "employee",
        password: hashPassword("password123")
      },
      {
        employeeId: "EMP002",
        name: "Jane Smith",
        email: "janesmith@company.com",
        department: "Marketing",
        designation: "Marketing Specialist",
        role: "employee",
        password: hashPassword("password123")
      },
      {
        employeeId: "EMP003",
        name: "Bob Miller",
        email: "bob@company.com",
        department: "Sales",
        designation: "Account Executive",
        role: "employee",
        password: hashPassword("password123")
      },
      {
        employeeId: "EMP004",
        name: "Alice Johnson",
        email: "alice@company.com",
        department: "Engineering",
        designation: "QA Engineer",
        role: "employee",
        password: hashPassword("password123")
      }
    ];
    fs.writeFileSync(EMPLOYEES_FILE, JSON.stringify(defaultEmployees, null, 2), "utf-8");
  }

  // Seed default leaves if file doesn't exist
  if (!fs.existsSync(LEAVES_FILE)) {
    const defaultLeaves: LeaveRequest[] = [
      {
        leaveId: "LV-1001",
        employeeId: "EMP001",
        employeeName: "John Doe",
        department: "Engineering",
        leaveType: "Sick Leave",
        startDate: "2026-04-10",
        endDate: "2026-04-12",
        reason: "Severe throat infection and doctor advised vocal/bed rest",
        status: "Approved",
        hrRemarks: "Get well soon, John! Please submit a medical certificate upon return.",
        appliedDate: "2026-04-09"
      },
      {
        leaveId: "LV-1002",
        employeeId: "EMP001",
        employeeName: "John Doe",
        department: "Engineering",
        leaveType: "Earned Leave",
        startDate: "2026-05-15",
        endDate: "2026-05-20",
        reason: "Planned annual family vacation trip to Hawaii",
        status: "Approved",
        hrRemarks: "Approved! Ensure hand-over notes are shared with the engineering lead.",
        appliedDate: "2026-05-01"
      },
      {
        leaveId: "LV-1003",
        employeeId: "EMP002",
        employeeName: "Jane Smith",
        department: "Marketing",
        leaveType: "Sick Leave",
        startDate: "2026-05-02",
        endDate: "2026-05-03",
        reason: "Migraine headache, unable to look closely at screens",
        status: "Approved",
        hrRemarks: "Approved. Take complete rest.",
        appliedDate: "2026-05-02"
      },
      {
        leaveId: "LV-1004",
        employeeId: "EMP002",
        employeeName: "Jane Smith",
        department: "Marketing",
        leaveType: "Casual Leave",
        startDate: "2026-06-10",
        endDate: "2026-06-11",
        reason: "Personal work at municipality office regarding house registration",
        status: "Approved",
        hrRemarks: "Approved. Enjoy your weekend extension.",
        appliedDate: "2026-06-08"
      },
      {
        leaveId: "LV-1005",
        employeeId: "EMP003",
        employeeName: "Bob Miller",
        department: "Sales",
        leaveType: "Earned Leave",
        startDate: "2026-04-01",
        endDate: "2026-04-08",
        reason: "Moving houses and assisting parent relocations",
        status: "Approved",
        hrRemarks: "Approved. Hope the relocation goes smoothly.",
        appliedDate: "2026-03-24"
      },
      {
        leaveId: "LV-1006",
        employeeId: "EMP003",
        employeeName: "Bob Miller",
        department: "Sales",
        leaveType: "Casual Leave",
        startDate: "2026-06-12",
        endDate: "2026-06-13",
        reason: "Attending local photography exhibition and meetup",
        status: "Rejected",
        hrRemarks: "Crucial project demo for client 'Astra' is scheduled on June 12. Kindly request rescheduling these dates if possible.",
        appliedDate: "2026-06-05"
      },
      {
        leaveId: "LV-1007",
        employeeId: "EMP001",
        employeeName: "John Doe",
        department: "Engineering",
        leaveType: "Casual Leave",
        startDate: "2026-06-25",
        endDate: "2026-06-26",
        reason: "Attending college roommate's wedding ceremony as best man",
        status: "Pending",
        hrRemarks: "",
        appliedDate: "2026-06-18"
      },
      {
        leaveId: "LV-1008",
        employeeId: "EMP004",
        employeeName: "Alice Johnson",
        department: "Engineering",
        leaveType: "Casual Leave",
        startDate: "2026-06-22",
        endDate: "2026-06-23",
        reason: "Daughter's preschool sports day celebration and parent meet",
        status: "Pending",
        hrRemarks: "",
        appliedDate: "2026-06-19"
      }
    ];
    fs.writeFileSync(LEAVES_FILE, JSON.stringify(defaultLeaves, null, 2), "utf-8");
  }
}

// Helpers for data read/write
function readEmployees(): Employee[] {
  try {
    const data = fs.readFileSync(EMPLOYEES_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

function writeEmployees(employees: Employee[]) {
  fs.writeFileSync(EMPLOYEES_FILE, JSON.stringify(employees, null, 2), "utf-8");
}

function readLeaves(): LeaveRequest[] {
  try {
    const data = fs.readFileSync(LEAVES_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

function writeLeaves(leaves: LeaveRequest[]) {
  fs.writeFileSync(LEAVES_FILE, JSON.stringify(leaves, null, 2), "utf-8");
}

function hashPassword(password: string): string {
  // Simple SHA-256 password hash using native Node.js crypto module
  return crypto.createHash("sha256").update(password).digest("hex");
}

// Global sessions in-memory storage (tokens mapped to employeeId)
const activeSessions = new Map<string, string>();

async function startServer() {
  initializeDatabase();
  
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Log requests
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });

  // Authentication Middleware
  const authenticateUser = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "No credentials provided. Please sign in." });
    }
    const token = authHeader.substring(7);
    const employeeId = activeSessions.get(token);
    if (!employeeId) {
      return res.status(401).json({ error: "Invalid or expired session. Please sign in again." });
    }

    const employees = readEmployees();
    const employee = employees.find(e => e.employeeId === employeeId);
    if (!employee) {
      return res.status(401).json({ error: "Employee account not found." });
    }

    // Attach requester context to request
    (req as any).user = {
      employeeId: employee.employeeId,
      name: employee.name,
      email: employee.email,
      department: employee.department,
      designation: employee.designation,
      role: employee.role
    };
    next();
  };

  // HR Guard Middleware
  const requireHR = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const user = (req as any).user;
    if (user.role !== "hr") {
      return res.status(403).json({ error: "Access denied. HR Administrator permissions required." });
    }
    next();
  };

  // --- API ROUTES ---

  // POST: Login
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const employees = readEmployees();
    const employee = employees.find(e => e.email.toLowerCase() === email.toLowerCase());

    if (!employee || employee.password !== hashPassword(password)) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // Generate a secure session token
    const token = crypto.randomUUID();
    activeSessions.set(token, employee.employeeId);

    // Return the response, stripping out the hashed password
    const { password: _, ...employeeProfile } = employee;
    res.json({
      token,
      user: employeeProfile
    });
  });

  // POST: Sign Out
  app.post("/api/auth/logout", (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      activeSessions.delete(token);
    }
    res.json({ success: true, message: "Logged out successfully" });
  });

  // GET: Current Session Profile
  app.get("/api/auth/me", authenticateUser, (req, res) => {
    res.json((req as any).user);
  });

  // PUT: Update Profile (User themselves can update, or HR can)
  app.put("/api/auth/profile", authenticateUser, (req, res) => {
    const reqUser = (req as any).user;
    const { name, email, password, designation, department } = req.body;

    const employees = readEmployees();
    const employeeIdx = employees.findIndex(e => e.employeeId === reqUser.employeeId);

    if (employeeIdx === -1) {
      return res.status(404).json({ error: "Employee profile not found" });
    }

    // Check if email already claimed by another employee
    if (email && email.toLowerCase() !== employees[employeeIdx].email.toLowerCase()) {
      const emailQuery = employees.find(e => e.email.toLowerCase() === email.toLowerCase());
      if (emailQuery) {
        return res.status(400).json({ error: "Email address is already in use by another account." });
      }
      employees[employeeIdx].email = email;
    }

    if (name) employees[employeeIdx].name = name;
    if (designation) employees[employeeIdx].designation = designation;
    if (department) employees[employeeIdx].department = department;
    if (password && password.trim() !== "") {
      employees[employeeIdx].password = hashPassword(password);
    }

    writeEmployees(employees);

    // If matching leaves exists, let's update leave records as well
    const leaves = readLeaves();
    let leavesChanged = false;
    leaves.forEach(lv => {
      if (lv.employeeId === reqUser.employeeId) {
        if (name) lv.employeeName = name;
        if (department) lv.department = department;
        leavesChanged = true;
      }
    });
    if (leavesChanged) {
      writeLeaves(leaves);
    }

    const { password: _, ...updatedEmployee } = employees[employeeIdx];
    res.json({
      success: true,
      message: "Profile updated successfully.",
      user: updatedEmployee
    });
  });

  // GET: All Employees (HR-only)
  app.get("/api/employees", authenticateUser, requireHR, (req, res) => {
    const employees = readEmployees();
    // Return all profiles without their passwords
    const profiles = employees.map(({ password, ...rest }) => rest);
    res.json(profiles);
  });

  // POST: Add Employee (HR-only)
  app.post("/api/employees", authenticateUser, requireHR, (req, res) => {
    const { employeeId, name, email, department, designation, role, password } = req.body;

    if (!employeeId || !name || !email || !department || !designation || !role || !password) {
      return res.status(400).json({ error: "All fields are required to create an employee record." });
    }

    const employees = readEmployees();
    if (employees.some(e => e.employeeId.toUpperCase() === employeeId.toUpperCase())) {
      return res.status(400).json({ error: `Employee ID ${employeeId} already exists.` });
    }
    if (employees.some(e => e.email.toLowerCase() === email.toLowerCase())) {
      return res.status(400).json({ error: "Email already exists in the system." });
    }

    const newEmployee: Employee = {
      employeeId: employeeId.toUpperCase(),
      name,
      email: email.toLowerCase(),
      department,
      designation,
      role: role as any,
      password: hashPassword(password)
    };

    employees.push(newEmployee);
    writeEmployees(employees);

    const { password: _, ...profile } = newEmployee;
    res.status(201).json({
      success: true,
      message: "Employee account created successfully.",
      employee: profile
    });
  });

  // PUT: Update Employee by ID (HR-only, for managing employees)
  app.put("/api/employees/:id", authenticateUser, requireHR, (req, res) => {
    const targetId = req.params.id.toUpperCase();
    const { name, email, department, designation, role, password } = req.body;

    const employees = readEmployees();
    const idx = employees.findIndex(e => e.employeeId === targetId);

    if (idx === -1) {
      return res.status(404).json({ error: "Employee record not found." });
    }

    if (email && email.toLowerCase() !== employees[idx].email.toLowerCase()) {
      if (employees.some(e => e.email.toLowerCase() === email.toLowerCase())) {
        return res.status(400).json({ error: "Email is already in use by another employee." });
      }
      employees[idx].email = email;
    }

    if (name) employees[idx].name = name;
    if (department) employees[idx].department = department;
    if (designation) employees[idx].designation = designation;
    if (role) employees[idx].role = role;
    if (password && password.trim() !== "") {
      employees[idx].password = hashPassword(password);
    }

    writeEmployees(employees);

    // Sync leave tables denormalized names/departments
    const leaves = readLeaves();
    let updatedLeaves = false;
    leaves.forEach(lv => {
      if (lv.employeeId === targetId) {
        if (name) lv.employeeName = name;
        if (department) lv.department = department;
        updatedLeaves = true;
      }
    });
    if (updatedLeaves) {
      writeLeaves(leaves);
    }

    const { password: _, ...updatedProfile } = employees[idx];
    res.json({
      success: true,
      message: "Employee details updated successfully.",
      employee: updatedProfile
    });
  });

  // DELETE: Delete Employee (HR-only)
  app.delete("/api/employees/:id", authenticateUser, requireHR, (req, res) => {
    const targetId = req.params.id.toUpperCase();
    
    // Prevent HR from deleting themselves
    const reqUser = (req as any).user;
    if (reqUser.employeeId === targetId) {
      return res.status(400).json({ error: "You cannot delete your own HR administrator account." });
    }

    const employees = readEmployees();
    const filtered = employees.filter(e => e.employeeId !== targetId);

    if (employees.length === filtered.length) {
      return res.status(404).json({ error: "Employee record not found." });
    }

    writeEmployees(filtered);

    // Delete associated leave requests if needed, or leave them as history (let's keep for dashboard, or we can leave them)
    res.json({
      success: true,
      message: `Employee ${targetId} and their account have been successfully removed.`
    });
  });

  // GET: Leave Requests
  app.get("/api/leaves", authenticateUser, (req, res) => {
    const user = (req as any).user;
    const leaves = readLeaves();

    if (user.role === "hr") {
      // HR sees all requests
      res.json(leaves);
    } else {
      // Employees see only their own requests
      const personalLeaves = leaves.filter(l => l.employeeId === user.employeeId);
      res.json(personalLeaves);
    }
  });

  // POST: Apply Leave
  app.post("/api/leaves", authenticateUser, (req, res) => {
    const user = (req as any).user;
    const { leaveType, startDate, endDate, reason } = req.body;

    if (!leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({ error: "All leave parameters (leaveType, startDate, endDate, reason) are required." });
    }

    // Date sanity check
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ error: "Invalid date format." });
    }
    if (start > end) {
      return res.status(400).json({ error: "Start date cannot be after end date." });
    }

    // Check for duplicate/overlapping leaves
    const leaves = readLeaves();
    const overlapping = leaves.some(l => 
      l.employeeId === user.employeeId &&
      l.status !== "Rejected" &&
      ((startDate >= l.startDate && startDate <= l.endDate) ||
       (endDate >= l.startDate && endDate <= l.endDate) ||
       (startDate <= l.startDate && endDate >= l.endDate))
    );

    if (overlapping) {
      return res.status(400).json({ error: "You already have an active leave request covering these dates." });
    }

    // Build unique Leave ID
    const leaveId = "LV-" + Math.floor(1000 + Math.random() * 9000);

    const newRequest: LeaveRequest = {
      leaveId,
      employeeId: user.employeeId,
      employeeName: user.name,
      department: user.department,
      leaveType: leaveType as LeaveType,
      startDate,
      endDate,
      reason,
      status: "Pending",
      hrRemarks: "",
      appliedDate: new Date().toISOString().split("T")[0]
    };

    leaves.unshift(newRequest); // Add to beginning of array so it appears most recent
    writeLeaves(leaves);

    res.status(201).json({
      success: true,
      message: "Leave application submitted successfully. Current status is Pending.",
      leave: newRequest
    });
  });

  // PUT: Approve / Reject Leave Request (HR-only)
  app.put("/api/leaves/:id/status", authenticateUser, requireHR, (req, res) => {
    const leaveId = req.params.id;
    const { status, hrRemarks } = req.body;

    if (!status || !["Approved", "Rejected", "Pending"].includes(status)) {
      return res.status(400).json({ error: "Valid status ('Approved', 'Rejected', 'Pending') is required." });
    }

    const leaves = readLeaves();
    const idx = leaves.findIndex(l => l.leaveId === leaveId);

    if (idx === -1) {
      return res.status(404).json({ error: "Leave request not found." });
    }

    leaves[idx].status = status as LeaveStatus;
    leaves[idx].hrRemarks = hrRemarks || "";
    writeLeaves(leaves);

    res.json({
      success: true,
      message: `Leave request has been ${status.toLowerCase()} successfully.`,
      leave: leaves[idx]
    });
  });

  // GET: Dashboard Stats (Dynamic Calculations)
  app.get("/api/dashboard/stats", authenticateUser, (req, res) => {
    const user = (req as any).user;
    const leaves = readLeaves();
    
    // Filter leaves based on view level (employees see their own breakdown, HR sees aggregated corporate overview)
    const targetLeaves = user.role === "hr" 
      ? leaves 
      : leaves.filter(l => l.employeeId === user.employeeId);

    const totalRequests = targetLeaves.length;
    const approvedCount = targetLeaves.filter(l => l.status === "Approved").length;
    const rejectedCount = targetLeaves.filter(l => l.status === "Rejected").length;
    const pendingCount = targetLeaves.filter(l => l.status === "Pending").length;

    // Leave Types Distribution
    const leaveTypeDistribution: Record<LeaveType, number> = {
      "Casual Leave": 0,
      "Sick Leave": 0,
      "Earned Leave": 0
    };
    targetLeaves.forEach(l => {
      if (l.leaveType in leaveTypeDistribution) {
        leaveTypeDistribution[l.leaveType]++;
      }
    });

    // Department Stats (HR sees general distribution, employees see personal/internal dept ratios)
    const departmentStats: Record<string, { total: number; approved: number; pending: number }> = {};
    targetLeaves.forEach(l => {
      const dept = l.department || "General";
      if (!departmentStats[dept]) {
        departmentStats[dept] = { total: 0, approved: 0, pending: 0 };
      }
      departmentStats[dept].total++;
      if (l.status === "Approved") departmentStats[dept].approved++;
      if (l.status === "Pending") departmentStats[dept].pending++;
    });

    // Monthly trends (Last 4 months, e.g. Mar, Apr, May, Jun 2026)
    // Key format: "YYYY-MM" -> e.g. "2026-06"
    const monthlyTrends: Record<string, { total: number; approved: number; rejected: number }> = {};
    const monthsRange = ["2026-03", "2026-04", "2026-05", "2026-06"];
    monthsRange.forEach(m => {
      monthlyTrends[m] = { total: 0, approved: 0, rejected: 0 };
    });

    targetLeaves.forEach(l => {
      const monthKey = l.appliedDate.substring(0, 7); // YYYY-MM
      if (monthlyTrends[monthKey]) {
        monthlyTrends[monthKey].total++;
        if (l.status === "Approved") monthlyTrends[monthKey].approved++;
        if (l.status === "Rejected") monthlyTrends[monthKey].rejected++;
      } else {
        // If outside monthsRange, add dynamically
        if (monthKey.match(/^\d{4}-\d{2}$/)) {
          monthlyTrends[monthKey] = {
            total: 1,
            approved: l.status === "Approved" ? 1 : 0,
            rejected: l.status === "Rejected" ? 1 : 0
          };
        }
      }
    });

    const statsResponse: DashboardStats = {
      totalRequests,
      approvedCount,
      rejectedCount,
      pendingCount,
      leaveTypeDistribution,
      departmentStats,
      monthlyTrends
    };

    res.json(statsResponse);
  });

  // --- DEV & PRODUCTION BUILD STATIC MIDDLEWARE ---

  if (process.env.NODE_ENV !== "production") {
    // Development Mode: Mount Vite's Middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode: Serve Built Frontend
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[HR Server] Running securely on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Critical: Failed to boot leave management backend", err);
});

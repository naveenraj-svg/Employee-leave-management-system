export type Role = 'employee' | 'hr';
export type LeaveType = 'Casual Leave' | 'Sick Leave' | 'Earned Leave';
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export interface Employee {
  employeeId: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  role: Role;
  password?: string; // Opt out in client responses
}

export interface LeaveRequest {
  leaveId: string;
  employeeId: string;
  employeeName: string; // denormalized for easier rendering/sorting
  department: string;   // denormalized
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  hrRemarks: string;
  appliedDate: string;
}

export interface DashboardStats {
  totalRequests: number;
  approvedCount: number;
  rejectedCount: number;
  pendingCount: number;
  leaveTypeDistribution: Record<LeaveType, number>;
  departmentStats: Record<string, { total: number; approved: number; pending: number }>;
  monthlyTrends: Record<string, { total: number; approved: number; rejected: number }>;
}

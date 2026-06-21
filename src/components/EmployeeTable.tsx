import React, { useState } from "react";
import { Employee, Role } from "../types";
import { UserPlus, Search, Edit2, Trash2, Key, Shield, User, Landmark, Briefcase, Mail, X } from "lucide-react";

interface Props {
  employees: Employee[];
  onAddEmployee: (emp: Employee) => Promise<void>;
  onUpdateEmployee: (empId: string, emp: Partial<Employee>) => Promise<void>;
  onDeleteEmployee: (empId: string) => Promise<void>;
}

export const EmployeeTable: React.FC<Props> = ({
  employees,
  onAddEmployee,
  onUpdateEmployee,
  onDeleteEmployee,
}) => {
  // Search & Filter State
  const [query, setQuery] = useState("");
  const [filterDept, setFilterDept] = useState("");

  // Managing form drawer state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  // Form State
  const [empId, setEmpId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("Engineering");
  const [designation, setDesignation] = useState("");
  const [role, setRole] = useState<Role>("employee");
  const [password, setPassword] = useState("");

  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Common corporate departments
  const departmentOptions = [
    "Engineering",
    "People Operations",
    "Marketing",
    "Sales",
    "Finance",
    "Customer Experience",
    "Product Management",
  ];

  // Filtering
  const filteredEmployees = employees.filter((e) => {
    const matchesQuery =
      e.name.toLowerCase().includes(query.toLowerCase()) ||
      e.employeeId.toLowerCase().includes(query.toLowerCase());
    const matchesDept = filterDept === "" || e.department === filterDept;
    return matchesQuery && matchesDept;
  });

  const openAddMode = () => {
    setEditingEmployee(null);
    setEmpId("");
    setName("");
    setEmail("");
    setDepartment("Engineering");
    setDesignation("");
    setRole("employee");
    setPassword("");
    setErrorMsg("");
    setIsFormOpen(true);
  };

  const openEditMode = (emp: Employee) => {
    setEditingEmployee(emp);
    setEmpId(emp.employeeId);
    setName(emp.name);
    setEmail(emp.email);
    setDepartment(emp.department);
    setDesignation(emp.designation);
    setRole(emp.role);
    setPassword(""); // always blank for security during load
    setErrorMsg("");
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!empId || !name || !email || !designation) {
      setErrorMsg("Please fill in all core user fields.");
      return;
    }

    if (!editingEmployee && !password) {
      setErrorMsg("Password is required for registration.");
      return;
    }

    setLoading(true);
    try {
      if (editingEmployee) {
        // Update employee
        const updateParams: Partial<Employee> = {
          name,
          email,
          department,
          designation,
          role,
        };
        if (password.trim() !== "") {
          updateParams.password = password;
        }
        await onUpdateEmployee(editingEmployee.employeeId, updateParams);
      } else {
        // Add new employee
        const newEmp: Employee = {
          employeeId: empId.trim().toUpperCase(),
          name: name.trim(),
          email: email.trim().toLowerCase(),
          department,
          designation: designation.trim(),
          role,
          password: password,
        };
        await onAddEmployee(newEmp);
      }
      setIsFormOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to submit employee data.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (targetId: string, empName: string) => {
    if (confirm(`Are you absolutely sure you want to completely remove Employee ${targetId} (${empName})? All records will be deactivated.`)) {
      try {
        await onDeleteEmployee(targetId);
      } catch (err: any) {
        alert(err.message || "Failed to delete record.");
      }
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      
      {/* Search & Table Block (Col Span 2 on large screen) */}
      <div className="xl:col-span-2 space-y-4">
        
        {/* Controls */}
        <div className="bg-white p-4 border border-slate-100 rounded-xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-1 gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                id="searchEmpQueryInput"
                type="text"
                placeholder="Search by ID or Name..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full text-xs font-semibold pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            
            <select
              id="filterEmpDeptSelect"
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              className="text-xs font-semibold px-2.5 py-2 border border-slate-200 rounded-lg text-slate-700 bg-white"
            >
              <option value="">All Departments</option>
              {departmentOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={openAddMode}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-xs whitespace-nowrap"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Add Employee
          </button>
        </div>

        {/* List Table */}
        <div className="bg-white border border-slate-100 rounded-xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-[10px] font-bold tracking-wider uppercase">
                  <th className="py-3 px-4">Employee ID</th>
                  <th className="py-3 px-4 border-l border-slate-100/50">Full Name</th>
                  <th className="py-3 px-4 border-l border-slate-100/50">Details / Office</th>
                  <th className="py-3 px-4 border-l border-slate-100/50">Role</th>
                  <th className="py-3 px-4 border-l border-slate-100/50 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400 font-medium">
                      No registered employees match your current criteria.
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map((e) => (
                    <tr key={e.employeeId} className="hover:bg-slate-50/40 transition-colors">
                      <td className="py-4 px-4 font-mono font-bold text-slate-900">
                        {e.employeeId}
                      </td>
                      
                      <td className="py-4 px-4 border-l border-slate-100/40">
                        <div className="font-semibold text-slate-800">{e.name}</div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-0.5 mt-0.5">
                          <Mail className="w-3 h-3 text-slate-300" />
                          {e.email}
                        </div>
                      </td>

                      <td className="py-4 px-4 border-l border-slate-100/40 text-slate-600/90 font-medium">
                        <div>{e.designation}</div>
                        <div className="text-[10px] text-slate-400">{e.department}</div>
                      </td>

                      <td className="py-4 px-4 border-l border-slate-100/40">
                        {e.role === "hr" ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-semibold rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100/40">
                            <Shield className="w-3 h-3 text-indigo-500" />
                            HR Manager
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-semibold rounded-md bg-slate-50 text-slate-600 border border-slate-200/40">
                            <User className="w-3 h-3 text-slate-400" />
                            Employee
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4 border-l border-slate-100/40 text-right">
                        <div className="inline-flex items-center gap-1 max-w-fit">
                          <button
                            onClick={() => openEditMode(e)}
                            className="p-1 px-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-50 rounded"
                            title="Edit Employee details"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(e.employeeId, e.name)}
                            className="p-1 px-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-50 rounded"
                            title="Remove Employee account"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Addition and Editing Form drawer (on Right / Bottom) */}
      <div className={`space-y-4 ${isFormOpen ? "block" : "hidden xl:block"}`}>
        {isFormOpen ? (
          <div className="bg-white p-5 border border-indigo-100/70 rounded-xl shadow-xs">
            <div className="flex justify-between items-center pb-3 mb-4 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-indigo-500" />
                {editingEmployee ? "Edit Corporate Record" : "Add New Employee"}
              </span>
              <button
                onClick={() => setIsFormOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded xl:hidden"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-100 text-rose-800 text-xs rounded-lg font-medium">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              <div>
                <label htmlFor="empIdInput" className="block text-xs font-bold text-slate-600 mb-1">Employee ID</label>
                <div className="relative">
                  <Key className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    id="empIdInput"
                    type="text"
                    required
                    disabled={!!editingEmployee}
                    placeholder="e.g. EMP109"
                    value={empId}
                    onChange={(e) => setEmpId(e.target.value)}
                    className="w-full text-xs font-semibold pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-slate-700 bg-white disabled:bg-slate-50 disabled:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  {editingEmployee ? "ID cannot be changed." : "Must be unique within the company."}
                </p>
              </div>

              <div>
                <label htmlFor="empNameInput" className="block text-xs font-bold text-slate-600 mb-1">Employee Name</label>
                <div className="relative">
                  <User className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    id="empNameInput"
                    type="text"
                    required
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full text-xs font-semibold pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-slate-700 bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="empEmailInput" className="block text-xs font-bold text-slate-600 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    id="empEmailInput"
                    type="email"
                    required
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full text-xs font-semibold pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-slate-700 bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="empDeptSelect" className="block text-xs font-bold text-slate-600 mb-1">Department</label>
                <div className="relative">
                  <Landmark className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <select
                    id="empDeptSelect"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full text-xs font-semibold pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-slate-700 bg-white"
                  >
                    {departmentOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="empDesigInput" className="block text-xs font-bold text-slate-600 mb-1">Designation</label>
                <div className="relative">
                  <Briefcase className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    id="empDesigInput"
                    type="text"
                    required
                    placeholder="e.g. Lead Dev, Designer..."
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full text-xs font-semibold pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-slate-700 bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="empRoleSelect" className="block text-xs font-bold text-slate-600 mb-1">Access Role</label>
                <select
                  id="empRoleSelect"
                  value={role}
                  onChange={(e) => setRole(e.target.value as Role)}
                  className="w-full text-xs font-semibold px-3 py-2 border border-slate-200 rounded-lg text-slate-700 bg-white"
                >
                  <option value="employee">Employee Access</option>
                  <option value="hr">HR / Admin Access</option>
                </select>
              </div>

              <div>
                <label htmlFor="empPasswordInput" className="block text-xs font-bold text-slate-600 mb-1">
                  {editingEmployee ? "Reset Password (Optional)" : "Security Password"}
                </label>
                <input
                  id="empPasswordInput"
                  type="password"
                  placeholder={editingEmployee ? "Leave blank to keep same" : "password123"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-xs font-semibold px-3 py-2 border border-slate-200 rounded-lg text-slate-700 bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="flex gap-2.5 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-lg text-xs font-bold cursor-pointer transition-colors shadow-xs"
                >
                  {loading ? "Saving..." : editingEmployee ? "Save Record" : "Add Employee"}
                </button>
              </div>

            </form>
          </div>
        ) : (
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 text-center text-xs text-slate-400 font-medium py-16">
            <UserPlus className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p>Click "Add Employee" or choose an edit action to launch the workspace console drawer.</p>
          </div>
        )}
      </div>

    </div>
  );
};

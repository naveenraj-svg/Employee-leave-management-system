import React, { useState } from "react";
import { Employee } from "../types";
import { User, Mail, Shield, Landmark, Briefcase, Eye, EyeOff, Save, Key } from "lucide-react";

interface Props {
  user: Employee;
  onUpdateProfile: (profileData: {
    name?: string;
    email?: string;
    password?: string;
  }) => Promise<void>;
}

export const ProfileEdit: React.FC<Props> = ({ user, onUpdateProfile }) => {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!name || name.trim() === "") {
      setErrorMsg("Your name cannot be empty.");
      return;
    }

    if (!email || email.trim() === "") {
      setErrorMsg("Email address cannot be empty.");
      return;
    }

    if (password && password !== confirmPassword) {
      setErrorMsg("New password and confirm password fields do not match.");
      return;
    }

    setLoading(true);
    try {
      const payload: { name: string; email: string; password?: string } = {
        name: name.trim(),
        email: email.trim()
      };
      if (password && password.trim() !== "") {
        payload.password = password;
      }
      await onUpdateProfile(payload);
      setPassword("");
      setConfirmPassword("");
      setSuccessMsg("Your account profile was updated successfully!");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to edit your profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Profile summary card */}
      <div className="space-y-4">
        <div className="bg-white p-6 border border-slate-100 rounded-xl shadow-xs text-center flex flex-col items-center">
          <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center font-bold text-2xl mb-3 border-2 border-indigo-100">
            {user.name.split(" ").map(w => w[0]).join("")}
          </div>
          <h3 className="font-bold text-slate-800 text-lg leading-snug">{user.name}</h3>
          <p className="text-xs text-slate-400 font-semibold mb-3">{user.employeeId}</p>
          
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100/40 text-indigo-700 text-xs font-semibold mb-5">
            <Shield className="w-3.5 h-3.5 text-indigo-600" />
            {user.role === "hr" ? "People Analyst / HR" : "Corporate Colleague"}
          </div>

          <div className="w-full text-left space-y-3 pt-4 border-t border-slate-50 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <Landmark className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Department</p>
                <p className="font-semibold text-slate-700">{user.department}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Designation</p>
                <p className="font-semibold text-slate-700">{user.designation}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <div className="bg-white p-6 border border-slate-100 rounded-xl shadow-xs lg:col-span-2">
        <h3 className="font-bold text-slate-800 text-base mb-1.5 flex items-center gap-1.5">
          <User className="w-5 h-5 text-indigo-500" />
          Update Credentials & Profile
        </h3>
        <p className="text-xs text-slate-500 mb-5 pb-3 border-b border-slate-50">
          Modify your email, login coordinates, and reset credentials.
        </p>

        {errorMsg && (
          <div className="mb-4 p-3.5 bg-rose-50 border border-rose-100 text-rose-800 text-xs rounded-xl font-medium">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-100 text-emerald-850 text-xs rounded-xl font-medium">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prefNameInput" className="block text-xs font-bold text-slate-700 mb-1">Display Name</label>
              <div className="relative">
                <User className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  id="prefNameInput"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xs font-semibold pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prefEmailInput" className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  id="prefEmailInput"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-xs font-semibold pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-50 pt-4 mt-2">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1 mb-3">
              <Key className="w-3.5 h-3.5 text-slate-400" />
              Reset Security Password
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prefPassInput" className="block text-xs font-bold text-slate-700 mb-1">New Password</label>
                <div className="relative">
                  <input
                    id="prefPassInput"
                    type={showPass ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2 border border-slate-200 rounded-lg text-slate-700"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="prefConfirmPassInput" className="block text-xs font-bold text-slate-700 mb-1">Confirm New Password</label>
                <input
                  id="prefConfirmPassInput"
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full text-xs font-semibold px-3 py-2 border border-slate-200 rounded-lg text-slate-700"
                />
              </div>
            </div>
            <p className="text-[10px] text-slate-400 font-medium mt-1.5">
              Leave both password fields completely blank if you do not wish to reset your credentials.
            </p>
          </div>

          <div className="flex justify-end pt-2">
            <button
              id="saveProfileBtn"
              type="submit"
              disabled={loading}
              className={`flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 active:bg-indigo-800 transition-colors shadow-xs ${
                loading ? "opacity-75 cursor-wait" : ""
              }`}
            >
              <Save className="w-3.5 h-3.5" />
              {loading ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
      
    </div>
  );
};

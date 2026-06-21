import React, { useEffect } from "react";
import { CheckCircle, AlertCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "info";

export interface ToastMessage {
  id: string;
  type: ToastType;
  text: string;
}

interface ToastProps {
  toast: ToastMessage;
  onClose: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(toast.id);
    }, 4500);
    return () => clearTimeout(timer);
  }, [toast.id, onClose]);

  const config = {
    success: {
      bg: "bg-emerald-50 border-emerald-100",
      text: "text-emerald-800",
      icon: <CheckCircle className="w-5 h-5 text-emerald-600" />,
    },
    error: {
      bg: "bg-rose-50 border-rose-100",
      text: "text-rose-800",
      icon: <AlertCircle className="w-5 h-5 text-rose-600" />,
    },
    info: {
      bg: "bg-slate-50 border-slate-100",
      text: "text-slate-800",
      icon: <Info className="w-5 h-5 text-slate-600" />,
    },
  }[toast.type];

  return (
    <div
      className={`flex items-center gap-3 p-4 border rounded-xl shadow-lg ${config.bg} ${config.text} transition-all duration-300 animate-slide-in max-w-sm`}
    >
      <div className="flex-shrink-0">{config.icon}</div>
      <div className="flex-grow text-sm font-medium pr-2">{toast.text}</div>
      <button
        onClick={() => onClose(toast.id)}
        className="flex-shrink-0 text-slate-400 hover:text-slate-600 rounded-lg p-0.5"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

interface ToastContainerProps {
  toasts: ToastMessage[];
  onRemove: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onRemove }) => {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed top-5 right-5 z-50 flex flex-col gap-2 max-w-md">
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} onClose={onRemove} />
      ))}
    </div>
  );
};

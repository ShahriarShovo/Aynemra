"use client";
import React, { createContext, useContext, useState, useCallback, useRef } from "react";
import { Trash2, AlertTriangle } from "lucide-react";



export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
}

interface AdminConfirmContextType {
  confirm: (options: ConfirmOptions | string) => Promise<boolean>;
}

const AdminConfirmContext = createContext<AdminConfirmContextType | undefined>(undefined);

export function AdminConfirmProvider({ children }: { children: React.ReactNode }) {
  const [modalState, setModalState] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmText: string;
    cancelText: string;
    isDestructive: boolean;
  }>({
    open: false,
    title: "Confirm Action",
    message: "",
    confirmText: "Confirm",
    cancelText: "Cancel",
    isDestructive: true,
  });

  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback((options: ConfirmOptions | string) => {
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
      if (typeof options === "string") {
        setModalState({
          open: true,
          title: "Are you sure?",
          message: options,
          confirmText: "Confirm",
          cancelText: "Cancel",
          isDestructive: true,
        });
      } else {
        setModalState({
          open: true,
          title: options.title || "Are you sure?",
          message: options.message,
          confirmText: options.confirmText || (options.isDestructive ? "Delete" : "Confirm"),
          cancelText: options.cancelText || "Cancel",
          isDestructive: options.isDestructive ?? true,
        });
      }
    });
  }, []);

  const handleResolve = (val: boolean) => {
    setModalState((prev) => ({ ...prev, open: false }));
    if (resolverRef.current) {
      resolverRef.current(val);
      resolverRef.current = null;
    }
  };

  return (
    <AdminConfirmContext.Provider value={{ confirm }}>
      {children}
      {modalState.open && (
        <div 
          className="fixed inset-0 z-[99999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => handleResolve(false)}
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-150 p-6 space-y-4 border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div
                className={`p-2.5 rounded-xl shrink-0 ${
                  modalState.isDestructive
                    ? "bg-rose-50 text-rose-600"
                    : "bg-purple-50 text-brand-purple"
                }`}
              >
                {modalState.isDestructive ? (
                  <Trash2 className="w-5 h-5" />
                ) : (
                  <AlertTriangle className="w-5 h-5" />
                )}
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-slate-900 text-base">{modalState.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{modalState.message}</p>
              </div>
            </div>

            <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleResolve(false)}
                className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl text-xs transition-colors"
              >
                {modalState.cancelText}
              </button>
              <button
                type="button"
                onClick={() => handleResolve(true)}
                className={`px-4 py-2 font-bold text-white rounded-xl text-xs shadow-md transition-colors ${
                  modalState.isDestructive
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-brand-purple hover:bg-brand-purple-dark"
                }`}
              >
                {modalState.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminConfirmContext.Provider>
  );
}

export function useAdminConfirm() {
  const context = useContext(AdminConfirmContext);
  if (!context) {
    throw new Error("useAdminConfirm must be used within an AdminConfirmProvider");
  }
  return context;
}


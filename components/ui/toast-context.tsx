"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

type ToastType = {
  id: number;
  title: string;
  description?: string;
  variant?: "default" | "success" | "destructive";
};

type ToastContextType = {
  toasts: ToastType[];
  toast: (args: Omit<ToastType, "id">) => void;
};

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<ToastType[]>([]);

  const toast = useCallback(
    ({ title, description, variant = "default" }: Omit<ToastType, "id">) => {
      const id = Date.now();
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3000);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ toasts, toast }}>
      {children}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
};

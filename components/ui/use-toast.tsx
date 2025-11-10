"use client";

import { useState, useCallback } from "react";

type ToastType = {
  id: number;
  title: string;
  description?: string;
  variant?: "default" | "success" | "destructive";
};

export function useToast() {
  const [toasts, setToasts] = useState<ToastType[]>([]);

  const toast = useCallback(
    ({
      title,
      description,
      variant = "default",
    }: Omit<ToastType, "id">) => {
      const id = Date.now();
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3000);
    },
    []
  );

  return { toast, toasts };
}

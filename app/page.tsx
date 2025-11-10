"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      // ✅ Logged-in user → Go to dashboard
      router.replace("/dashboard");
    } else {
      // 🚪 No token → Go to login page
      router.replace("/login");
    }
  }, [router]);

  return (
    <div className="flex items-center justify-center h-screen text-gray-600 text-xl">
      Redirecting...
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function ThankYouPage() {
  const [name, setName] = useState("");
  const router = useRouter();

  useEffect(() => {
    const username = localStorage.getItem("username");
    if (username) setName(username);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    router.push("/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 via-indigo-100 to-purple-100 px-4">
      <div className="bg-white/90 backdrop-blur-md border border-white/40 p-10 rounded-3xl shadow-xl text-center space-y-6 w-full max-w-md">
        {/* 🎉 Header */}
        <h1 className="text-3xl font-extrabold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          Thank You, {name || "User"}! 🎉
        </h1>

        {/* ✨ Message */}
        <p className="text-gray-600 leading-relaxed text-base">
          Your account has been successfully created.
          <br />
          Our admin team will assign your office assets soon.
        </p>

        <p className="text-blue-600 font-semibold text-sm">
          Please check back later for updates.
        </p>

        {/* 🔘 Logout Button */}
        <Button
          onClick={handleLogout}
          className="w-full mt-6 h-12 text-lg font-semibold bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-xl shadow-md hover:shadow-lg transition-transform hover:scale-105"
        >
          🚪 Logout
        </Button>

        {/* Footer */}
        <div className="pt-4 text-xs text-gray-500 border-t border-gray-100">
          © 2025 Samyutha Info Technologies. All rights reserved.
        </div>
      </div>
    </div>
  );
}

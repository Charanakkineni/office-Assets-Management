"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Toaster } from "@/components/ui/toaster";
import { ToastProvider } from "@radix-ui/react-toast";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("User");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedRole = localStorage.getItem("role");
    const storedName = localStorage.getItem("username");

    if (!token) {
      router.replace("/login");
      return;
    }

    if (storedRole) setRole(storedRole);
    if (storedName) setUserName(storedName);

    setLoading(false);
  }, [router]);

  useEffect(() => {
    if (!loading && role) {
      if (role.toUpperCase() === "EMPLOYEE") router.replace("/thankyou");
      else if (role.toUpperCase() !== "ADMIN") router.replace("/login");
    }
  }, [loading, role, router]);

  const handleLogout = () => {
    localStorage.clear();
    router.replace("/login");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 font-medium">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  if (role?.toUpperCase() !== "ADMIN") return null;

  const navLinks = [
    { href: "/dashboard", label: "Overview", icon: "🏠" },
    { href: "/dashboard/assets", label: "Assets", icon: "💻" },
    { href: "/dashboard/assignments", label: "History", icon: "📜" },
    { href: "/dashboard/employees", label: "Employees", icon: "👥" },
  ];

  return (
    <ToastProvider>
      <div className="flex h-screen overflow-hidden bg-gray-50">
        {/* Sidebar */}
        <aside className="fixed top-0 left-0 h-full w-64 bg-gradient-to-b from-white to-gray-50 border-r border-gray-200 flex flex-col justify-between z-50 shadow-sm">
          <div className="p-6 flex flex-col flex-grow">
            {/* Logo/Title */}
            <div className="mb-8">
              <h2 className="text-xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
                <span className="text-2xl">📦</span>
                <span className="bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
                  Assets Management
                </span>
              </h2>
              <div className="mt-2 h-1 w-12 bg-gradient-to-r from-blue-600 to-blue-400 rounded-full"></div>
            </div>

            {/* Navigation */}
            <nav className="space-y-1 flex-1">
              {navLinks.map(({ href, label, icon }) => {
                const isActive = pathname === href;
                return (
                  <Link key={href} href={href}>
                    <motion.div
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                        isActive
                          ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                          : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                      }`}
                    >
                      <span className={`text-xl ${isActive ? "scale-110" : ""}`}>
                        {icon}
                      </span>
                      <span className="font-medium">{label}</span>
                      {isActive && (
                        <motion.div
                          layoutId="activeIndicator"
                          className="ml-auto w-1.5 h-1.5 rounded-full bg-white"
                          transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        />
                      )}
                    </motion.div>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* User Menu */}
          <div className="p-6 border-t border-gray-200 bg-white">
            <div className="relative">
              <button
                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-semibold shadow-sm">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 text-left">
                  <p className="font-semibold text-gray-900 text-sm leading-tight">
                    {userName}
                  </p>
                  <p className="text-xs text-gray-500">Administrator</p>
                </div>
                <motion.span
                  animate={{ rotate: menuOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="text-gray-400 text-sm"
                >
                  ▼
                </motion.span>
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute bottom-full left-0 right-0 mb-2 bg-white shadow-xl rounded-lg border border-gray-200 overflow-hidden"
                  >
                    <Button
                      variant="ghost"
                      className="w-full text-red-600 hover:bg-red-50 hover:text-red-700 font-medium py-3 rounded-none"
                      onClick={handleLogout}
                    >
                      <span className="mr-2">🚪</span>
                      Logout
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 ml-64 bg-gray-50 p-6 overflow-y-auto">
          {children}
          <Toaster />
        </main>
      </div>
    </ToastProvider>
  );
}
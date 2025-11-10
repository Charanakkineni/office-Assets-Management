"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignUp = async () => {
    if (!name || !email || !password) {
      toast.warn("All fields are required");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Account created successfully! Redirecting...");
        setTimeout(() => {
          window.location.href = "/login";
        }, 1500);
      } else {
        toast.error(data.error || "Signup failed");
      }
    } catch (err) {
      toast.error("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 via-indigo-100 to-purple-100 px-4">
      {/* Card */}
      <div className="bg-white/90 backdrop-blur-md p-10 rounded-3xl shadow-xl w-full max-w-md border border-white/40">
        {/* Header */}
        <h1 className="text-4xl font-extrabold text-center mb-2 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          Create an Account
        </h1>
        <p className="text-center text-gray-600 mb-10">
          Join Samyutha Asset Management System
        </p>

        {/* Form */}
        <div className="space-y-6">
          <Input
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading}
            className="h-12 text-base border-gray-200 rounded-xl focus:border-blue-500 focus:ring-blue-500 shadow-sm"
          />
          <Input
            placeholder="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            className="h-12 text-base border-gray-200 rounded-xl focus:border-blue-500 focus:ring-blue-500 shadow-sm"
          />
          <Input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            className="h-12 text-base border-gray-200 rounded-xl focus:border-blue-500 focus:ring-blue-500 shadow-sm"
          />

          {/* Sign Up Button */}
          <Button
            onClick={handleSignUp}
            disabled={loading}
            className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl shadow-md hover:shadow-lg transform transition-all duration-200 hover:scale-105"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="animate-spin h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    opacity="0.3"
                  />
                  <path
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8z"
                  />
                </svg>
                Creating...
              </span>
            ) : (
              "Sign Up"
            )}
          </Button>

          {/* Redirect to Login */}
          <p className="text-center text-sm text-gray-600">
            Already have an account?{" "}
            <button
              onClick={() => router.push("/login")}
              className="text-blue-600 font-semibold hover:underline hover:text-blue-800 transition-colors"
            >
              Log in here
            </button>
          </p>
        </div>

        {/* Footer */}
        <div className="mt-10 text-center text-xs text-gray-500">
          © 2025 Samyutha Info Technologies. All rights reserved.
        </div>
      </div>

      <ToastContainer position="top-right" autoClose={3000} theme="light" />
    </div>
  );
}

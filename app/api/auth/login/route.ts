// app/api/auth/login/route.ts
import { NextRequest } from "next/server";
import { loginUser } from "@/app/lib/auth";
import { success, error } from "@/app/lib/response";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) return error("Email and password required", 400);

    const { token, user } = await loginUser(email, password);

    const response = success({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

    // Set HttpOnly cookie (secure in production)
    response.cookies.set("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return response;
  } catch (err: any) {
    return error(err.message || "Server error", 500);
  }
}
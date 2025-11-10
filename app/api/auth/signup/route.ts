// app/api/auth/signup/route.ts
import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { success, error } from "@/app/lib/response";

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) return error("All fields required", 400);
    if (password.length < 6) return error("Password too short", 400);

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return error("Email already exists", 400);

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        password: hashed,
        role: "EMPLOYEE", // default role
      },
    });

    return success({ message: "User created", user: { id: user.id, name: user.name, email: user.email } });
  } catch (err: any) {
    console.error("Signup error:", err);
    return error("Server error", 500);
  }
}
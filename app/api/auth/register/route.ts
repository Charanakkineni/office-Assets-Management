import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { signToken } from "@/app/lib/jwt";
import { success, error } from "@/app/lib/response";

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, role } = await req.json();
    if (!name || !email || !password)
      return error("All fields are required", 400);

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return error("Email already registered", 400);

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role || "EMPLOYEE",
      },
    });

    const token = signToken({
      id: newUser.id,
      role: newUser.role,
      email: newUser.email,
    });

    const response = success({
      message: "User registered successfully",
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        role: newUser.role,
        email: newUser.email,
      },
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
    });

    return response;
  } catch (err: any) {
    return error(err.message || "Server error", 500);
  }
}

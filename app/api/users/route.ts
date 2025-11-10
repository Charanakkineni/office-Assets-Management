import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { authenticateRequest } from "@/app/lib/auth";
import { isAdmin, isHR } from "@/app/lib/roles";
import { success, error } from "@/app/lib/response";

/**
 * GET /api/users
 * - Only Admins or HR can view all users
 */
export async function GET(req: NextRequest) {
  try {
    const user = authenticateRequest(req);

    if (!isAdmin(user.role) && !isHR(user.role)) {
      return error("Forbidden", 403);
    }

    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
    });

    return success({ users });
  } catch (err: any) {
    console.error("❌ Error fetching users:", err);
    return error(err.message || "Failed to fetch users", 400);
  }
}

/**
 * POST /api/users
 * - Create a new system user (Admin/HR only)
 */
export async function POST(req: NextRequest) {
  try {
    const authUser = authenticateRequest(req);
    if (!isAdmin(authUser.role) && !isHR(authUser.role)) {
      return error("Forbidden", 403);
    }

    const { name, email, password, role, department } = await req.json();

    if (!name || !email || !password) {
      return error("All fields are required", 400);
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return error("Email already exists", 400);
    }

    const bcrypt = (await import("bcryptjs")).default;
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role || "EMPLOYEE",
        department: department || null,
      },
    });

    return success(
      {
        message: "User created successfully",
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          department: newUser.department,
        },
      },
      201
    );
  } catch (err: any) {
    console.error("❌ Error creating user:", err);
    return error(err.message || "Failed to create user", 500);
  }
}

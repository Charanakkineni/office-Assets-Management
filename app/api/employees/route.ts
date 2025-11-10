// app/api/employees/route.ts

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";
  const role = searchParams.get("role") || "";
  const page = Number(searchParams.get("page") || "1");
  const pageSize = Number(searchParams.get("pageSize") || "5");

  const where: any = {
    deletedAt: null,
    AND: [],
  };

  if (search) {
    where.AND.push({
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { employeeId: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ],
    });
  }
  if (role) {
    where.AND.push({ role: { contains: role, mode: "insensitive" } });
  }

  const skip = (page - 1) * pageSize;

  try {
    const [employees, total] = await Promise.all([
      prisma.employee.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
      }),
      prisma.employee.count({ where }),
    ]);

    return NextResponse.json({ employees, total });
  } catch (error) {
    console.error("GET employees error:", error);
    return NextResponse.json(
      { error: "Failed to fetch employees" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, age, role, employeeId, dateOfJoining } = body;

    // === VALIDATION ===
    if (!name?.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    if (!email?.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
    }
    if (!employeeId?.trim()) {
      return NextResponse.json({ error: "Employee ID is required" }, { status: 400 });
    }
    if (!role?.trim()) {
      return NextResponse.json({ error: "Role is required" }, { status: 400 });
    }
    if (!age || isNaN(Number(age)) || Number(age) < 18 || Number(age) > 100) {
      return NextResponse.json({ error: "Valid age (18-100) is required" }, { status: 400 });
    }
    if (!dateOfJoining) {
      return NextResponse.json({ error: "Date of joining is required" }, { status: 400 });
    }

    // === CREATE EMPLOYEE ===
    const employee = await prisma.employee.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        employeeId: employeeId.trim().toUpperCase(),
        role: role.trim(),
        age: Number(age),
        dateOfJoining: new Date(dateOfJoining),
      },
    });

    return NextResponse.json(
      { success: true, employee, message: "Employee added successfully" },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST /api/employees error:", error);

    // Handle duplicate email or employeeId
    if (error.code === "P2002") {
      const field = error.meta?.target?.[0] === "email" ? "Email" : "Employee ID";
      return NextResponse.json(
        { error: `${field} already exists` },
        { status: 409 }
      );
    }

    // Handle invalid date
    if (error.message.includes("Invalid time value")) {
      return NextResponse.json(
        { error: "Invalid date format. Use YYYY-MM-DD" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to add employee", details: error.message },
      { status: 500 }
    );
  }
}
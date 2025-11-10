// app/api/employees/[id]/route.ts

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// PUT - Update Employee
export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);

    if (!numericId || isNaN(numericId)) {
      return NextResponse.json(
        { error: "Invalid employee ID" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { name, email, age, role, employeeId, dateOfJoining } = body;

    // Basic validation
    if (!name?.trim()) return NextResponse.json({ error: "Name is required" }, { status: 400 });
    if (!email?.trim() || !/^\S+@\S+\.\S+$/.test(email))
      return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
    if (!age || isNaN(Number(age)) || Number(age) <= 0)
      return NextResponse.json({ error: "Valid age is required" }, { status: 400 });
    if (!role?.trim()) return NextResponse.json({ error: "Role is required" }, { status: 400 });
    if (!employeeId?.trim()) return NextResponse.json({ error: "Employee ID is required" }, { status: 400 });
    if (!dateOfJoining) return NextResponse.json({ error: "Date of joining is required" }, { status: 400 });

    const updated = await prisma.employee.update({
      where: { id: numericId },
      data: {
        name: name.trim(),
        email: email.trim(),
        age: Number(age),
        role: role.trim(),
        employeeId: employeeId.trim(),
        dateOfJoining: new Date(dateOfJoining),
      },
    });

    return NextResponse.json({ success: true, employee: updated });
  } catch (error: any) {
    console.error("PUT /api/employees/[id] error:", error);

    if (error.code === "P2025") {
      // Prisma record not found
      return NextResponse.json({ error: "Employee not found" }, { status: 404 });
    }

    return NextResponse.json(
      { error: "Failed to update employee", details: error.message },
      { status: 500 }
    );
  }
}

// DELETE - Delete Employee
export async function DELETE(
  _: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);

    if (!numericId || isNaN(numericId)) {
      return NextResponse.json(
        { error: "Invalid employee ID" },
        { status: 400 }
      );
    }

    const updated = await prisma.employee.update({
      where: { id: numericId },
      data: {
    deletedAt: new Date(),
    email: `deleted_${numericId}_${Date.now()}@deleted.com`, 
    employeeId: `DEL_${numericId}_${Date.now()}`, 
  },
    });

    return NextResponse.json({
      success: true,
      message: `Employee '${updated.name}' deleted successfully`,
    });
  } catch (error: any) {
    console.error("Soft DELETE error:", error);

    if (error.code === "P2025") {
      return NextResponse.json({ error: "Employee not found" }, { status: 404 });
    }

    return NextResponse.json(
      { error: "Failed to delete employee", details: error.message },
      { status: 500 }
    );
  }
}
// app/api/assets/assign/route.ts
import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { authenticateRequest } from "@/app/lib/auth";
import { isAdmin, isHR } from "@/app/lib/roles";
import { success, error } from "@/app/lib/response";

export async function POST(req: NextRequest) {
  try {
    const user = authenticateRequest(req);
    if (!user || (!isAdmin(user.role) && !isHR(user.role))) {
      return error("Forbidden", 403);
    }

    const body = await req.json();
    const assetId = Number(body.assetId);
    const employeeId = body.employeeId ? Number(body.employeeId) : null;
    const assignedById = body.assignedById ? Number(body.assignedById) : user.id;

    if (!assetId || !employeeId) {
      return error("Asset ID and Employee ID are required", 400);
    }

    const asset = await prisma.asset.findUnique({ where: { id: assetId } });
    if (!asset) return error("Asset not found", 404);
    if (asset.status !== "AVAILABLE") return error("Asset is not available", 400);

    const employee = await prisma.employee.findUnique({ where: { id: employeeId } });
    if (!employee) return error("Employee not found", 404);

    const updated = await prisma.$transaction(async (tx) => {
      const upd = await tx.asset.update({
        where: { id: assetId },
        data: {
          status: "ASSIGNED",
          assignedToEmployeeId: employeeId,
          assignedByUserId: assignedById,
          // Clear user assignment if any
          assignedToUserId: null,
        },
        include: {
          assignedToEmployee: true,
          assignedByUser: true,        // ← FIXED: was assignedByEmployee
        },
      });

      await tx.assignmentHistory.create({
        data: {
          assetId,
          assetName: asset.name,
          employeeId,
          assignedById: assignedById,
          userId: assignedById,
        },
      });

      return upd;
    });

    return success({ asset: updated }, 201);
  } catch (err: any) {
    console.error("Assign asset error:", err);
    return error(err.message || "Failed to assign asset", 400);
  }
}
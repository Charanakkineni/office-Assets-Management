// app/api/assets/unassign/route.ts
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

    const { assetId } = await req.json();
    if (!assetId) return error("Asset ID required", 400);

    const asset = await prisma.asset.findUnique({
      where: { id: Number(assetId) },
      include: { assignedToEmployee: true },
    });

    if (!asset) return error("Asset not found", 404);

    let updated;

    if (asset.assignedToEmployeeId) {
      updated = await prisma.$transaction(async (tx) => {
        await tx.assignmentHistory.updateMany({
          where: {
            assetId: Number(assetId),
            employeeId: asset.assignedToEmployeeId!,
            returnedAt: null,
          },
          data: { returnedAt: new Date() },
        });

        return tx.asset.update({
          where: { id: Number(assetId) },
          data: {
            status: "AVAILABLE",
            assignedToEmployeeId: null,
            assignedByUserId: null,
            assignedToUserId: null,
          },
          include: {
            assignedToEmployee: true,
            assignedByUser: true,
          },
        });
      });
    } else if (asset.assignedToUserId) {
      updated = await prisma.$transaction(async (tx) => {
        const latest = await tx.assignmentHistory.findFirst({
          where: { assetId: Number(assetId), userId: asset.assignedToUserId, returnedAt: null },
          orderBy: { assignedAt: "desc" },
        });
        if (!latest) throw new Error("No active assignment found");

        await tx.assignmentHistory.update({
          where: { id: latest.id },
          data: { returnedAt: new Date() },
        });

        return tx.asset.update({
          where: { id: Number(assetId) },
          data: {
            assignedToUserId: null,
            status: "AVAILABLE",
          },
          include: { assignedByUser: true },
        });
      });
    } else {
      return error("Asset is not assigned", 400);
    }

    return success({ asset: updated });
  } catch (err: any) {
    console.error("Unassign asset error:", err);
    return error(err.message || "Failed to unassign asset", 400);
  }
}
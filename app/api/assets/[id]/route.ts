import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { authenticateRequest } from "@/app/lib/auth";
import { isAdmin, isHR } from "@/app/lib/roles";
import { saveFiles, removeImageUrlsFromDisk } from "@/app/lib/upload";
import { success, error } from "@/app/lib/response";
import fs from "fs";
import path from "path";

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const asset = await prisma.asset.findUnique({
      where: { id: Number(id) },
      include: {
        assignedToEmployee: true,
        assignedByEmployee: true,
        assignmentHistory: {
          include: { employee: true, assignedBy: true },
          orderBy: { assignedAt: "desc" },
        },
      },
    });
    if (!asset) return error("Asset not found", 404);
    return success({ asset });
  } catch (err: any) {
    return error(err.message, 404);
  }
}

export async function PUT(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const user = authenticateRequest(req);
    if (!user || (!isAdmin(user.role) && !isHR(user.role))) return error("Forbidden", 403);

    const existing = await prisma.asset.findUnique({ where: { id: Number(id) } });
    if (!existing) return error("Asset not found", 404);

    const contentType = req.headers.get("content-type") || "";
    let payload: any = {};

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();

      payload = {
        name: formData.get("name") as string,
        type: formData.get("type") as string,
        serialNumber: formData.get("serialNumber") as string,
        model: (formData.get("model") as string) || null,
        purchaseDate: formData.get("purchaseDate")
          ? new Date(formData.get("purchaseDate") as string)
          : null,
        condition: (formData.get("condition") as string) || null,
        status: (formData.get("status") as any) || existing.status,
      };

      const newFiles = formData.getAll("images") as File[];
      const newUrls = await saveFiles(newFiles);

      const removed = formData.getAll("removedImages") as string[];
      const kept = (existing.imageUrls ?? []).filter((url) => !removed.includes(url));
      for (const r of removed) {
        const fullPath = path.join(process.cwd(), "public", r);
        if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
      }

      payload.imageUrls = [...kept, ...newUrls];
    } else {
      payload = await req.json();
    }

    const updated = await prisma.asset.update({
      where: { id: Number(id) },
      data: payload,
    });

    return success({ asset: updated });
  } catch (err: any) {
    console.error("❌ Error updating asset:", err);
    return error(err.message || "Failed to update asset", 400);
  }
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const existing = await prisma.asset.findUnique({ where: { id: Number(id) } });
    if (!existing) return error("Asset not found", 404);

    removeImageUrlsFromDisk(existing.imageUrls ?? []);
    await prisma.asset.delete({ where: { id: Number(id) } });

    return success({ message: "Asset deleted successfully" });
  } catch (err: any) {
    console.error("❌ Delete asset error:", err);
    return error(err.message, 400);
  }
}

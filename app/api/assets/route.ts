// app/api/assets/route.ts
import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { authenticateRequest } from "@/app/lib/auth";
import { isAdmin, isHR } from "@/app/lib/roles";
import { success, error } from "@/app/lib/response";
import { saveFiles, removeImageUrlsFromDisk } from "@/app/lib/upload";

export async function GET() {
  try {
    const assets = await prisma.asset.findMany({
      include: {
        assignedToEmployee: true,
        assignedByUser: true,
        assignedToUser: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return success({ assets });
  } catch (err: any) {
    console.error("Error fetching assets:", err);
    return error("Failed to fetch assets", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = authenticateRequest(req);
    if (!user || (!isAdmin(user.role) && !isHR(user.role))) {
      return error("Forbidden", 403);
    }

    const formData = await req.formData();
    const name = formData.get("name") as string;
    const type = formData.get("type") as string;
    const images = formData.getAll("images") as File[];

    if (!name || !type) {
      return error("Name and Type are required", 400);
    }

    const imageUrls = await saveFiles(images);

    const asset = await prisma.asset.create({
      data: {
        name,
        type,
        serialNumber: (formData.get("serialNumber") as string) || undefined,
        model: (formData.get("model") as string) || null,
        purchaseDate: formData.get("purchaseDate")
          ? new Date(formData.get("purchaseDate") as string)
          : null,
        condition: (formData.get("condition") as string) || null,
        imageUrls,
      },
    });

    return success({ asset }, 201);
  } catch (err: any) {
    console.error("Create asset error:", err);
    return error(err.message || "Failed to create asset", 400);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = authenticateRequest(req);
    if (!user || (!isAdmin(user.role) && !isHR(user.role))) {
      return error("Forbidden", 403);
    }

    const formData = await req.formData();
    const idStr = formData.get("id");
    if (!idStr) return error("Asset ID required", 400);
    const id = Number(idStr);

    const existing = await prisma.asset.findUnique({
      where: { id },
      select: { imageUrls: true },
    });
    if (!existing) return error("Asset not found", 404);

    // Handle removed images
    const removedImages = formData.getAll("removedImages") as string[];
    if (removedImages.length > 0) {
      removeImageUrlsFromDisk(removedImages);
    }

    // Handle new images
    const newImages = formData.getAll("images") as File[];
    const newImageUrls = await saveFiles(newImages);

    // Keep old images that weren't removed
    const keptImages = existing.imageUrls.filter(
      (url) => !removedImages.includes(url)
    );

    const updated = await prisma.asset.update({
      where: { id },
      data: {
        name: formData.get("name") as string,
        type: formData.get("type") as string,
        serialNumber: (formData.get("serialNumber") as string) || undefined,
        model: (formData.get("model") as string) || null,
        purchaseDate: formData.get("purchaseDate")
          ? new Date(formData.get("purchaseDate") as string)
          : null,
        condition: (formData.get("condition") as string) || null,
        status: (formData.get("status") as any) || undefined,
        imageUrls: {
          set: [...keptImages, ...newImageUrls],
        },
      },
    });

    return success({ asset: updated });
  } catch (err: any) {
    console.error("Update asset error:", err);
    return error(err.message || "Failed to update asset", 400);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = authenticateRequest(req);
    if (!user || (!isAdmin(user.role) && !isHR(user.role))) {
      return error("Forbidden", 403);
    }

    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!id) return error("ID required", 400);

    const asset = await prisma.asset.findUnique({
      where: { id },
      select: { imageUrls: true },
    });
    if (!asset) return error("Asset not found", 404);

    // Delete images from disk
    removeImageUrlsFromDisk(asset.imageUrls);

    await prisma.asset.delete({ where: { id } });
    return success({ message: "Asset deleted" });
  } catch (err: any) {
    console.error("Delete asset error:", err);
    return error(err.message || "Failed to delete", 400);
  }
}
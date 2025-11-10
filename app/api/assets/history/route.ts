// app/api/assets/history/route.ts
import prisma from "@/lib/prisma";
import { success, error } from "@/app/lib/response";

export async function GET() {
  try {
    const history = await prisma.assignmentHistory.findMany({
      include: {
        employee: true,
        assignedBy: true,
        user: true,
        asset: {
          select: { name: true, type: true } // fallback if asset still exists
        },
      },
      orderBy: { assignedAt: "desc" },
    });

    // Enrich with asset name (from history or live asset)
    const enriched = history.map(h => ({
      ...h,
      assetName: h.assetName || h.asset?.name || "(Deleted Asset)",
      assetType: h.asset?.type || "Unknown",
    }));

    return success({ history: enriched });
  } catch (err: any) {
    console.error("History fetch error:", err);
    return error(err.message || "Failed to fetch history", 500);
  }
}
import { NextRequest, NextResponse } from "next/server";
import { ReportStatus } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import {
  getCategoryBreakdown,
  getPublicStats,
  listReportsPaginated,
} from "@/lib/report-queries";

export const dynamic = "force-dynamic";

const VALID_STATUSES = new Set<string>(Object.values(ReportStatus));

export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    const { searchParams } = new URL(request.url);
    const rawStatus = searchParams.get("status") ?? "ALL";
    const search = searchParams.get("search") ?? "";
    const rawLimit = parseInt(searchParams.get("limit") ?? "9", 10);
    const rawOffset = parseInt(searchParams.get("offset") ?? "0", 10);
    const limit = Number.isNaN(rawLimit) ? 9 : Math.min(Math.max(rawLimit, 1), 100);
    const offset = Number.isNaN(rawOffset) ? 0 : Math.max(rawOffset, 0);

    const status =
      rawStatus !== "ALL" && VALID_STATUSES.has(rawStatus)
        ? (rawStatus as ReportStatus)
        : "ALL";

    const [{ reports, hasMore }, stats, categoryBreakdown] = await Promise.all([
      listReportsPaginated({
        status,
        search,
        currentUserId: admin.id,
        limit,
        offset,
        includeResolvedPhoto: true,
      }),
      getPublicStats(),
      getCategoryBreakdown(),
    ]);

    return NextResponse.json(
      { reports, hasMore, stats, categoryBreakdown },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Autentikasi diperlukan" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Akses khusus Admin/Petugas" }, { status: 403 });
    }
    console.error("GET /api/admin/reports error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data manajemen laporan" },
      { status: 500 }
    );
  }
}

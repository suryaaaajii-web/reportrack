import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getSessionPayload, getSessionUser } from "@/lib/auth";
import {
  getCategoryBreakdown,
  getPublicStats,
  listReportsPaginated,
} from "@/lib/report-queries";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const payload = await getSessionPayload();
  if (!payload) {
    redirect("/masuk?redirect=/admin");
  }

  const isLikelyAdmin = payload.role === "ADMIN";
  const [user, feedResult, statsResult, breakdownResult] = await Promise.all([
    getSessionUser(),
    isLikelyAdmin
      ? listReportsPaginated({
          currentUserId: payload.userId,
          limit: 9,
          offset: 0,
          includeResolvedPhoto: true,
        })
      : Promise.resolve(null),
    isLikelyAdmin ? getPublicStats() : Promise.resolve(null),
    isLikelyAdmin ? getCategoryBreakdown() : Promise.resolve(null),
  ]);

  if (!user) {
    redirect("/masuk?redirect=/admin");
  }

  if (user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-rose-200 bg-white p-8 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-600">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-slate-900">
            Akses Khusus Petugas / Admin
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Halaman dashboard manajemen hanya dapat diakses oleh akun dengan peran{" "}
            <span className="font-mono font-bold">ADMIN</span>.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#0F4C5C] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0A3642]"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const [{ reports, hasMore }, stats, breakdown] =
    feedResult && statsResult && breakdownResult
      ? [feedResult, statsResult, breakdownResult]
      : await Promise.all([
          listReportsPaginated({
            currentUserId: user.id,
            limit: 9,
            offset: 0,
            includeResolvedPhoto: true,
          }),
          getPublicStats(),
          getCategoryBreakdown(),
        ]);

  return (
    <AdminDashboardClient
      initialReports={reports}
      initialHasMore={hasMore}
      initialStats={stats}
      initialBreakdown={breakdown}
      currentUser={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      }}
    />
  );
}

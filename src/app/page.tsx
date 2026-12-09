import React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  FilePlus2,
  Search,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { getSessionPayload, getSessionUser } from "@/lib/auth";
import { getPublicStats, listReportsPaginated } from "@/lib/report-queries";
import { HomeFeedClient } from "@/components/HomeFeedClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const payload = await getSessionPayload();
  const [sessionUser, stats, initialFeed] = await Promise.all([
    getSessionUser(),
    getPublicStats(),
    listReportsPaginated({
      currentUserId: payload?.userId ?? null,
      sort: "latest",
      limit: 9,
      offset: 0,
      includeResolvedPhoto: false,
    }),
  ]);

  const isAdmin = sessionUser?.role === "ADMIN";

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-[#0F4C5C] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#0A3642] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-slate-100">
                <ShieldCheck className="h-4 w-4 text-[#FB923C]" />
                Portal Transparansi Fasilitas Publik
              </div>
              <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.15]">
                Laporkan Kerusakan Fasilitas Publik,{" "}
                <span className="text-[#FB923C]">Lacak Perbaikannya</span>{" "}
                Secara Terbuka.
              </h1>
              <p className="mt-4 max-w-2xl text-base sm:text-lg text-slate-200 leading-relaxed">
                Dari jalan berlubang, lampu PJU padam, hingga drainase tersumbat.
                Setiap laporan mendapat kode tiket resmi dan pembaruan status
                langsung dari petugas di lapangan.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                {isAdmin ? (
                  <>
                    <Link
                      href="/admin"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#EA580C] px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-sm hover:bg-[#C2410C] transition-colors"
                    >
                      <ShieldCheck className="h-5 w-5" />
                      Buka Panel Admin
                    </Link>
                    <Link
                      href="/lacak"
                      className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-[#0A3642] px-5 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-[#082B35] transition-colors"
                    >
                      <Search className="h-5 w-5" />
                      Lacak Status Tiket
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/lapor"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#EA580C] px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-sm hover:bg-[#C2410C] transition-colors"
                    >
                      <FilePlus2 className="h-5 w-5" />
                      Buat Laporan Sekarang
                    </Link>
                    <a
                      href="#feed-laporan"
                      className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-[#0A3642] px-5 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-[#082B35] transition-colors"
                    >
                      Lihat Daftar Laporan
                    </a>
                  </>
                )}
              </div>
            </div>

            {/* Quick Ticket Tracker Box */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-md">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F4C5C]/10 text-[#0F4C5C]">
                    <Search className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Lacak Kode Tiket
                    </h2>
                    <p className="text-xs text-slate-500">
                      Cek progres perbaikan tanpa perlu login
                    </p>
                  </div>
                </div>

                <form action="/lacak" method="GET" className="mt-4 space-y-3">
                  <div>
                    <label
                      htmlFor="hero-ticket-input"
                      className="block text-xs font-semibold text-slate-600 mb-1.5"
                    >
                      Masukkan Kode Tiket Pengaduan
                    </label>
                    <input
                      id="hero-ticket-input"
                      name="kode"
                      type="text"
                      required
                      placeholder="RT-2026-001"
                      className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-4 py-3 font-mono text-sm font-semibold uppercase text-slate-900 placeholder:normal-case placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-[#0F4C5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/20"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F4C5C] px-5 py-3 text-sm font-bold text-white hover:bg-[#0A3642] transition-colors cursor-pointer"
                  >
                    <Search className="h-4 w-4" />
                    Lacak Progres Tiket
                  </button>
                </form>

                <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3.5 text-xs text-slate-500">
                  <span>Contoh cepat:</span>
                  {["RT-2026-001", "RT-2026-002", "RT-2026-003"].map((code) => (
                    <Link
                      key={code}
                      href={`/lacak?kode=${code}`}
                      className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0F4C5C] hover:bg-[#0F4C5C] hover:text-white transition-colors"
                    >
                      {code}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Real-time Stats Strip */}
      <section className="mx-auto max-w-7xl px-4 -mt-7 relative z-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Total Laporan Masuk
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F4C5C]/10 text-[#0F4C5C]">
                <ClipboardList className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
              {stats.totalReports}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {stats.waitingCount} menunggu verifikasi
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Sedang Diproses
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Clock className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-blue-700">
              {stats.inProgressCount}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Ditangani tim lapangan
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Selesai Ditangani
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-emerald-700">
              {stats.resolvedCount}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Tuntas dengan bukti foto
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Tingkat Penyelesaian
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-[#EA580C]">
                <TrendingUp className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#0F4C5C]">
              {stats.completionRate}%
            </p>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-[width] duration-300"
                style={{ width: `${stats.completionRate}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Public Report Feed */}
      <HomeFeedClient
        initialReports={initialFeed.reports}
        initialHasMore={initialFeed.hasMore}
      />
    </div>
  );
}

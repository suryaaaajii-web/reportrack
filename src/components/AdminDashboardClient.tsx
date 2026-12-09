"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ReportStatus } from "@prisma/client";
import {
  BarChart3,
  Camera,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock,
  ExternalLink,
  Loader2,
  Search,
  ShieldCheck,
  Trash2,
  Wrench,
  X,
  XCircle,
} from "lucide-react";
import type {
  CategoryBreakdownDTO,
  PublicStatsDTO,
  ReportSummaryDTO,
} from "@/lib/report-queries";
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  formatDateId,
} from "@/lib/constants";
import { compressImageToBase64 } from "@/lib/image-compress";
import { CategoryBadge, StatusBadge, UrgencyBadge } from "./StatusBadge";
import { useAuth, type ClientUser } from "./AuthProvider";
import { useToast } from "./ToastProvider";

const ADMIN_PAGE_SIZE = 9;
const STATUS_FILTER_OPTIONS = [
  "ALL",
  "MENUNGGU",
  "DIPROSES",
  "SELESAI",
  "DITOLAK",
] as const;
const STATUS_MODAL_OPTIONS = [
  "MENUNGGU",
  "DIPROSES",
  "SELESAI",
  "DITOLAK",
] as const;

const AdminReportRow = React.memo(function AdminReportRow({
  report,
  isDeleting,
  onFollowUp,
  onDelete,
}: {
  report: ReportSummaryDTO;
  isDeleting: boolean;
  onFollowUp: (report: ReportSummaryDTO) => void;
  onDelete: (report: ReportSummaryDTO) => void;
}) {
  return (
    <tr className="hover:bg-slate-50/80 transition-colors">
      <td className="px-5 py-4 align-top whitespace-nowrap">
        <span className="font-mono text-xs font-extrabold text-[#0F4C5C]">
          {report.ticketCode}
        </span>
        <p className="mt-1 text-xs text-slate-500">
          {formatDateId(report.createdAt)}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-400">
          {report.reporterName}
        </p>
      </td>

      <td className="px-5 py-4 align-top max-w-xs">
        <div className="flex items-start gap-3">
          <div className="w-20 shrink-0 aspect-video overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
            <img
              src={report.photoUrl}
              alt={report.title}
              width={80}
              height={45}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-900 line-clamp-2">
              {report.title}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">
              {report.location}
            </p>
          </div>
        </div>
      </td>

      <td className="px-5 py-4 align-top">
        <div className="flex flex-col items-start gap-1.5">
          <CategoryBadge category={report.category} />
          <UrgencyBadge urgency={report.urgency} />
        </div>
      </td>

      <td className="px-5 py-4 align-top whitespace-nowrap">
        <StatusBadge status={report.status} />
      </td>

      <td className="px-5 py-4 align-top text-center font-bold text-slate-700">
        {report.upvoteCount}
      </td>

      <td className="px-5 py-4 align-top text-right whitespace-nowrap">
        <div className="inline-flex items-center gap-1.5">
          <Link
            href={`/laporan/${report.id}`}
            title="Lihat detail publik"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => onFollowUp(report)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F4C5C] px-3 py-2 text-xs font-bold text-white hover:bg-[#0A3642] transition-colors cursor-pointer"
          >
            <Wrench className="h-3.5 w-3.5" />
            Tindak Lanjut
          </button>
          <button
            type="button"
            onClick={() => onDelete(report)}
            disabled={isDeleting}
            title="Hapus laporan spam"
            className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-600 hover:bg-rose-100 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {isDeleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </td>
    </tr>
  );
});

export function AdminDashboardClient({
  initialReports,
  initialHasMore = false,
  initialStats,
  initialBreakdown,
  currentUser,
}: {
  initialReports: ReportSummaryDTO[];
  initialHasMore?: boolean;
  initialStats: PublicStatsDTO;
  initialBreakdown: CategoryBreakdownDTO[];
  currentUser: ClientUser;
}) {
  const { user, setUser, refreshUser } = useAuth();
  const { showToast } = useToast();

  // Keep client AuthProvider synchronized with server-verified Admin session
  useEffect(() => {
    if (
      currentUser &&
      (!user || user.id !== currentUser.id || user.role !== currentUser.role)
    ) {
      setUser(currentUser);
    }
  }, [currentUser, user, setUser]);

  const [reports, setReports] = useState<ReportSummaryDTO[]>(initialReports);
  const [hasMore, setHasMore] = useState<boolean>(initialHasMore);
  const [stats, setStats] = useState<PublicStatsDTO>(initialStats);
  const [breakdown, setBreakdown] =
    useState<CategoryBreakdownDTO[]>(initialBreakdown);

  const [statusFilter, setStatusFilter] = useState<ReportStatus | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const isFirstRender = useRef(true);
  const reportsCountRef = useRef(initialReports.length);

  useEffect(() => {
    reportsCountRef.current = reports.length;
  }, [reports.length]);

  // Follow-up modal state
  const [selectedReport, setSelectedReport] = useState<ReportSummaryDTO | null>(
    null
  );
  const [nextStatus, setNextStatus] = useState<ReportStatus>("DIPROSES");
  const [note, setNote] = useState("");
  const [resolvedPhotoUrl, setResolvedPhotoUrl] = useState("");
  const [compressingPhoto, setCompressingPhoto] = useState(false);
  const [savingUpdate, setSavingUpdate] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchAdminList = useCallback(
    async (opts: {
      status: ReportStatus | "ALL";
      searchQuery: string;
      limit: number;
      offset: number;
      append?: boolean;
      signal?: AbortSignal;
    }) => {
      if (opts.append) {
        setLoadingMore(true);
      } else {
        setRefreshing(true);
      }

      try {
        const qs = new URLSearchParams();
        if (opts.status !== "ALL") qs.set("status", opts.status);
        if (opts.searchQuery.trim()) qs.set("search", opts.searchQuery.trim());
        qs.set("limit", String(opts.limit));
        qs.set("offset", String(opts.offset));

        const res = await fetch(`/api/admin/reports?${qs.toString()}`, {
          cache: "no-store",
          credentials: "include",
          signal: opts.signal,
        });

        if (res.status === 401) {
          showToast(
            "Sesi Admin Anda telah berakhir. Silakan masuk kembali.",
            "error"
          );
          await refreshUser();
          return;
        }

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          showToast(
            data.error || "Gagal menyinkronkan data manajemen laporan.",
            "error"
          );
          return;
        }

        const data = await res.json();
        const incoming: ReportSummaryDTO[] = data.reports ?? [];

        if (opts.append) {
          setReports((prev) => {
            const existingIds = new Set(prev.map((item) => item.id));
            return [
              ...prev,
              ...incoming.filter((item) => !existingIds.has(item.id)),
            ];
          });
        } else {
          setReports(incoming);
        }

        setHasMore(Boolean(data.hasMore));
        if (data.stats) setStats(data.stats);
        if (data.categoryBreakdown) setBreakdown(data.categoryBreakdown);
      } catch (err) {
        if ((err as { name?: string })?.name !== "AbortError") {
          showToast("Gagal menyinkronkan data manajemen laporan.", "error");
        }
      } finally {
        if (!opts.signal?.aborted) {
          setRefreshing(false);
          setLoadingMore(false);
        }
      }
    },
    [refreshUser, showToast]
  );

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const controller = new AbortController();
    fetchAdminList({
      status: statusFilter,
      searchQuery: debouncedSearch,
      limit: ADMIN_PAGE_SIZE,
      offset: 0,
      signal: controller.signal,
    });
    return () => controller.abort();
  }, [statusFilter, debouncedSearch, fetchAdminList]);

  const reloadAdminData = useCallback(async () => {
    const targetLimit = Math.max(ADMIN_PAGE_SIZE, reportsCountRef.current);
    await fetchAdminList({
      status: statusFilter,
      searchQuery: debouncedSearch,
      limit: targetLimit,
      offset: 0,
    });
  }, [debouncedSearch, fetchAdminList, statusFilter]);

  const handleLoadMore = useCallback(() => {
    if (loadingMore || !hasMore) return;
    fetchAdminList({
      status: statusFilter,
      searchQuery: debouncedSearch,
      limit: ADMIN_PAGE_SIZE,
      offset: reports.length,
      append: true,
    });
  }, [
    debouncedSearch,
    fetchAdminList,
    hasMore,
    loadingMore,
    reports.length,
    statusFilter,
  ]);

  const openFollowUpModal = useCallback((report: ReportSummaryDTO) => {
    setSelectedReport(report);
    setNextStatus(report.status === "MENUNGGU" ? "DIPROSES" : report.status);
    setNote("");
    setResolvedPhotoUrl(report.resolvedPhotoUrl ?? "");
  }, []);

  const handleResolvedPhotoChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompressingPhoto(true);
    try {
      const { dataUrl, sizeKb } = await compressImageToBase64(file);
      setResolvedPhotoUrl(dataUrl);
      showToast(`Foto bukti perbaikan dikompresi (${sizeKb} KB).`, "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memproses foto",
        "error"
      );
    } finally {
      setCompressingPhoto(false);
    }
  };

  const handleSaveFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport) return;

    const targetReport = selectedReport;
    setSavingUpdate(true);
    try {
      const res = await fetch(`/api/admin/reports/${targetReport.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        cache: "no-store",
        body: JSON.stringify({
          status: nextStatus,
          note: note.trim(),
          resolvedPhotoUrl,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        showToast(
          "Sesi Admin Anda telah berakhir. Silakan masuk kembali.",
          "error"
        );
        await refreshUser();
        return;
      }

      if (!res.ok) {
        showToast(data.error || "Gagal menyimpan tindak lanjut", "error");
        return;
      }

      // Optimistically update local report item immediately without resetting AuthProvider
      setReports((prev) =>
        prev.map((item) =>
          item.id === targetReport.id
            ? {
                ...item,
                status: data.report?.status ?? nextStatus,
                resolvedPhotoUrl:
                  data.report?.resolvedPhotoUrl ??
                  (resolvedPhotoUrl || null),
                updatedAt: data.report?.updatedAt ?? new Date().toISOString(),
              }
            : item
        )
      );

      showToast(
        `Status ${targetReport.ticketCode} diperbarui menjadi ${STATUS_LABELS[nextStatus]}.`,
        "success"
      );
      setSelectedReport(null);
      await reloadAdminData();
    } catch {
      showToast("Terjadi kesalahan jaringan.", "error");
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleDelete = useCallback(
    async (report: ReportSummaryDTO) => {
      if (
        !window.confirm(
          `Hapus permanen laporan "${report.title}" (${report.ticketCode})? Tindakan ini tidak dapat dibatalkan.`
        )
      ) {
        return;
      }

      setDeletingId(report.id);
      try {
        const res = await fetch(`/api/admin/reports/${report.id}`, {
          method: "DELETE",
          credentials: "include",
          cache: "no-store",
        });
        const data = await res.json().catch(() => ({}));

        if (res.status === 401) {
          showToast(
            "Sesi Admin Anda telah berakhir. Silakan masuk kembali.",
            "error"
          );
          await refreshUser();
          return;
        }

        if (!res.ok) {
          showToast(data.error || "Gagal menghapus laporan", "error");
          return;
        }

        setReports((prev) => prev.filter((item) => item.id !== report.id));
        showToast(`Laporan ${report.ticketCode} berhasil dihapus.`, "info");
        await reloadAdminData();
      } catch {
        showToast("Gagal menghapus laporan.", "error");
      } finally {
        setDeletingId(null);
      }
    },
    [refreshUser, reloadAdminData, showToast]
  );

  const maxCategoryCount = useMemo(
    () => Math.max(1, ...breakdown.map((b) => b.count)),
    [breakdown]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C5C]/10 px-3 py-1 text-xs font-bold text-[#0F4C5C]">
            <ShieldCheck className="h-3.5 w-3.5" />
            PANEL PETUGAS & ADMINISTRATOR
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Dashboard Manajemen Pengaduan
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pantau distribusi laporan, perbarui status tindak lanjut lapangan, dan unggah dokumentasi hasil perbaikan.
          </p>
        </div>

        {refreshing && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F4C5C]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Menyinkronkan data...
          </span>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Laporan</span>
            <ClipboardList className="h-4 w-4 text-[#0F4C5C]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {stats.totalReports}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-800">
            <span>Menunggu</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-700">
            {stats.waitingCount}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-blue-800">
            <span>Diproses</span>
            <Wrench className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-blue-700">
            {stats.inProgressCount}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-800">
            <span>Selesai</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
            {stats.resolvedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4 shadow-sm col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-xs font-semibold text-rose-800">
            <span>Ditolak</span>
            <XCircle className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-rose-700">
            {stats.rejectedCount}
          </p>
        </div>
      </div>

      {/* Category Distribution Bar Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <BarChart3 className="h-5 w-5 text-[#0F4C5C]" />
            Distribusi Laporan per Kategori Fasilitas
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            Penyelesaian: {stats.completionRate}%
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {breakdown.map((item) => {
            const widthPct = Math.round((item.count / maxCategoryCount) * 100);
            return (
              <div key={item.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-semibold text-slate-700">
                    {CATEGORY_LABELS[item.category]}
                  </span>
                  <span className="font-bold text-[#0F4C5C]">
                    {item.count} laporan ({item.percentage}%)
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#0F4C5C] transition-[width] duration-300"
                    style={{ width: `${item.count > 0 ? Math.max(8, widthPct) : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Management Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_FILTER_OPTIONS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    statusFilter === st
                      ? "bg-[#0F4C5C] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {st === "ALL" ? "Semua" : STATUS_LABELS[st]}
                </button>
              )
            )}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode tiket, judul, lokasi..."
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-[#0F4C5C] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8FAFC] text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3.5">Tiket & Tanggal</th>
                <th className="px-5 py-3.5">Laporan & Lokasi</th>
                <th className="px-5 py-3.5">Kategori & Urgensi</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-center">Dukungan</th>
                <th className="px-5 py-3.5 text-right">Aksi Petugas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    Tidak ada laporan pada filter ini.
                  </td>
                </tr>
              ) : (
                reports.map((report) => (
                  <AdminReportRow
                    key={report.id}
                    report={report}
                    isDeleting={deletingId === report.id}
                    onFollowUp={openFollowUpModal}
                    onDelete={handleDelete}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {hasMore && (
          <div className="border-t border-slate-200 bg-[#F8FAFC] px-5 py-4 flex justify-center">
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs sm:text-sm font-bold text-[#0F4C5C] hover:border-[#0F4C5C] hover:bg-[#0F4C5C]/5 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loadingMore ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memuat laporan...
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4" />
                  Muat Lebih Banyak Laporan
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Follow-Up Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-md">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <div>
                <span className="font-mono text-xs font-extrabold text-[#0F4C5C]">
                  {selectedReport.ticketCode}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Tindak Lanjut Laporan
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                aria-label="Tutup modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFollowUp} className="p-6 space-y-5">
              {/* Report Preview */}
              <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
                <div className="w-24 shrink-0 aspect-video overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                  <img
                    src={selectedReport.photoUrl}
                    alt={selectedReport.title}
                    width={96}
                    height={54}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900">
                    {selectedReport.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {selectedReport.location}
                  </p>
                  <div className="mt-1.5">
                    <StatusBadge status={selectedReport.status} />
                  </div>
                </div>
              </div>

              {/* Status Select */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                  Perbarui Status Laporan
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {STATUS_MODAL_OPTIONS.map((st) => {
                      const active = nextStatus === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setNextStatus(st)}
                          className={`rounded-xl border py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                            active
                              ? "border-[#0F4C5C] bg-[#0F4C5C] text-white shadow-sm"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {STATUS_LABELS[st]}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {/* Official Note */}
              <div>
                <label
                  htmlFor="admin-note"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                >
                  Tanggapan Resmi Petugas (Tercatat di Timeline){" "}
                  <span className="text-rose-600">*</span>
                </label>
                <textarea
                  id="admin-note"
                  required
                  minLength={5}
                  maxLength={2000}
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Contoh: Tim teknisi telah menambal lubang jalan dan melakukan pemadatan aspal."
                  className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-4 py-3 text-sm text-slate-900 focus:border-[#0F4C5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/15"
                />
              </div>

              {/* Upload Foto Bukti Perbaikan */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Foto Bukti Perbaikan (Opsional / Disarankan untuk Status Selesai)
                </label>
                {resolvedPhotoUrl ? (
                  <div className="overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50/40">
                    <div className="aspect-video max-h-52 w-full overflow-hidden bg-slate-100">
                      <img
                        src={resolvedPhotoUrl}
                        alt="Bukti perbaikan"
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between px-3 py-2 bg-white border-t border-slate-200">
                      <span className="text-xs font-semibold text-emerald-700">
                        Foto hasil perbaikan siap disimpan
                      </span>
                      <button
                        type="button"
                        onClick={() => setResolvedPhotoUrl("")}
                        className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                      >
                        Hapus Foto
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-[#F8FAFC] px-4 py-6 text-center hover:border-[#0F4C5C] cursor-pointer">
                    {compressingPhoto ? (
                      <Loader2 className="h-6 w-6 animate-spin text-[#0F4C5C]" />
                    ) : (
                      <>
                        <Camera className="h-6 w-6 text-[#0F4C5C]" />
                        <span className="mt-1.5 text-xs font-semibold text-slate-700">
                          Unggah foto kondisi setelah diperbaiki (Kompresi otomatis &lt; 150 KB)
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleResolvedPhotoChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingUpdate || compressingPhoto}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#EA580C] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#C2410C] disabled:opacity-60 cursor-pointer"
                >
                  {savingUpdate && <Loader2 className="h-4 w-4 animate-spin" />}
                  Simpan Pembaruan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

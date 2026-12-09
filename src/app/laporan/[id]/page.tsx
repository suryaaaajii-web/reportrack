import React from "react";
import { notFound } from "next/navigation";
import { getSessionPayload, getSessionUser } from "@/lib/auth";
import { getReportDetail } from "@/lib/report-queries";
import { ReportDetailClient } from "@/components/ReportDetailClient";

export const dynamic = "force-dynamic";

export default async function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, payload] = await Promise.all([params, getSessionPayload()]);
  const [sessionUser, report] = await Promise.all([
    getSessionUser(),
    getReportDetail(id, payload?.userId ?? null),
  ]);
  void sessionUser;

  if (!report) {
    notFound();
  }

  return <ReportDetailClient initialReport={report} />;
}

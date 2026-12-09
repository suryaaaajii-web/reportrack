import React from "react";
import { getSessionPayload, getSessionUser } from "@/lib/auth";
import { getReportDetail } from "@/lib/report-queries";
import { TrackTicketClient } from "@/components/TrackTicketClient";

export const dynamic = "force-dynamic";

export default async function LacakPage({
  searchParams,
}: {
  searchParams: Promise<{ kode?: string }>;
}) {
  const [resolved, payload] = await Promise.all([
    searchParams,
    getSessionPayload(),
  ]);
  const kode = typeof resolved.kode === "string" ? resolved.kode.trim() : "";

  const [sessionUser, initialReport] = await Promise.all([
    getSessionUser(),
    kode ? getReportDetail(kode, payload?.userId ?? null) : Promise.resolve(null),
  ]);
  void sessionUser;

  return (
    <TrackTicketClient
      key={kode}
      initialCode={kode}
      initialReport={initialReport}
    />
  );
}

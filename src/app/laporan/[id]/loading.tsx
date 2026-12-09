import React from "react";

export default function ReportDetailLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="h-5 w-44 rounded bg-slate-200" />
        <div className="h-8 w-36 rounded-lg bg-slate-200" />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="aspect-video w-full bg-slate-200" />
            <div className="p-6 space-y-4">
              <div className="h-5 w-40 rounded bg-slate-100" />
              <div className="h-7 w-4/5 rounded-lg bg-slate-200" />
              <div className="h-20 rounded-xl bg-slate-100" />
              <div className="h-4 w-full rounded bg-slate-100" />
              <div className="h-4 w-5/6 rounded bg-slate-100" />
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="h-6 w-52 rounded bg-slate-200" />
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <div className="h-4 w-24 rounded bg-slate-200" />
                <div className="h-4 w-full rounded bg-slate-100" />
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

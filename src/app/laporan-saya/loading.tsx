import React from "react";

export default function LaporanSayaLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="space-y-2">
          <div className="h-6 w-44 rounded-full bg-slate-200" />
          <div className="h-8 w-52 rounded-xl bg-slate-200" />
          <div className="h-4 w-72 rounded bg-slate-100" />
        </div>
        <div className="h-11 w-44 rounded-xl bg-slate-200" />
      </div>

      <div className="space-y-4">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-3 aspect-video md:aspect-auto md:min-h-[180px] bg-slate-200" />
              <div className="md:col-span-9 p-5 space-y-3">
                <div className="h-5 w-48 rounded bg-slate-100" />
                <div className="h-6 w-3/4 rounded bg-slate-200" />
                <div className="h-4 w-1/2 rounded bg-slate-100" />
                <div className="h-14 rounded-xl bg-slate-100" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

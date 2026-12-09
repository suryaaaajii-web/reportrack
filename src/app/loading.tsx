import React from "react";

export default function HomeLoading() {
  return (
    <div>
      {/* Hero Skeleton */}
      <section className="bg-[#0F4C5C] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="h-7 w-56 rounded-full bg-[#0A3642]" />
              <div className="h-11 w-full max-w-xl rounded-xl bg-[#0A3642]" />
              <div className="h-11 w-3/4 rounded-xl bg-[#0A3642]" />
              <div className="h-5 w-full max-w-lg rounded-lg bg-[#0A3642]" />
              <div className="pt-3 flex gap-3">
                <div className="h-12 w-48 rounded-xl bg-[#EA580C]/70" />
                <div className="h-12 w-44 rounded-xl bg-[#0A3642]" />
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="h-64 rounded-2xl border border-slate-200 bg-white p-6" />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip Skeleton */}
      <section className="mx-auto max-w-7xl px-4 -mt-7 relative z-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="h-3 w-24 rounded bg-slate-200" />
              <div className="mt-4 h-7 w-16 rounded bg-slate-200" />
              <div className="mt-2 h-3 w-28 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </section>

      {/* Feed Grid Skeleton */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-8 w-64 rounded-lg bg-slate-200 mb-6" />
        <div className="h-28 rounded-2xl border border-slate-200 bg-white mb-8" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="aspect-video w-full bg-slate-200" />
              <div className="p-5 space-y-3">
                <div className="h-4 w-32 rounded bg-slate-100" />
                <div className="h-5 w-4/5 rounded bg-slate-200" />
                <div className="h-4 w-full rounded bg-slate-100" />
                <div className="h-8 w-full rounded-lg bg-slate-100 mt-4" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

import React from "react";

export default function LacakLoading() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="text-center mb-8 space-y-3">
        <div className="mx-auto h-6 w-44 rounded-full bg-slate-200" />
        <div className="mx-auto h-9 w-80 max-w-full rounded-xl bg-slate-200" />
        <div className="mx-auto h-4 w-96 max-w-full rounded bg-slate-100" />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="h-12 flex-1 rounded-xl bg-slate-100" />
          <div className="h-12 w-full sm:w-36 rounded-xl bg-slate-200" />
        </div>
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="h-6 w-24 rounded-md bg-slate-100" />
          ))}
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="h-5 w-48 rounded bg-slate-200" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="md:col-span-5 aspect-video rounded-xl bg-slate-200" />
          <div className="md:col-span-7 space-y-3">
            <div className="h-5 w-36 rounded bg-slate-100" />
            <div className="h-6 w-4/5 rounded bg-slate-200" />
            <div className="h-4 w-full rounded bg-slate-100" />
            <div className="h-4 w-2/3 rounded bg-slate-100" />
          </div>
        </div>
      </div>
    </div>
  );
}

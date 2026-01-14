"use client";

import React, { useMemo, useState } from "react";

type Status = "ok" | "attention" | "urgent";

type Row = {
  key: string;
  label: string;
  placeholder: string;
};

const ROWS: Row[] = [
  { key: "test_drive", label: "Test Drive", placeholder: "notes / findings" },
  { key: "front_brakes", label: "Front Brakes", placeholder: "pad mm, rotor condition" },
  { key: "rear_brakes", label: "Rear Brakes", placeholder: "pad mm, rotor condition" },
  { key: "front_susp", label: "Front Suspension", placeholder: "play / noise / leaks" },
  { key: "rear_susp", label: "Rear Suspension", placeholder: "play / noise / leaks" },
  { key: "axles", label: "Drive Axles / Shafts", placeholder: "boots / noise" },
  { key: "alignment", label: "Alignment / Pull", placeholder: "straight / pulls" },
  { key: "tires", label: "Tires", placeholder: "LF/LR/RF/RR tread" },
  { key: "oil_leaks", label: "Engine Oil Leaks", placeholder: "dry / seep / active" },
  { key: "coolant_leaks", label: "Coolant Leaks", placeholder: "dry / seep / active" },
  { key: "belts", label: "Belts", placeholder: "cracks / noise" },
  { key: "hoses", label: "Hoses", placeholder: "soft / cracked" },
  { key: "lights", label: "Exterior Lighting", placeholder: "headlights / signals" },
  { key: "wipers", label: "Wipers / Washers", placeholder: "streaking / spray" },
  { key: "ac_heat", label: "A/C & Heat Operation", placeholder: "cold / hot" },
  { key: "audio", label: "Audio System", placeholder: "working / issues" },
];

function statusLabel(s: Status) {
  if (s === "ok") return "OK";
  if (s === "attention") return "ATTENTION";
  return "URGENT";
}

function statusStyles(s: Status) {
  // Tekmetric-ish pill styling (clean + obvious)
  if (s === "ok") {
    return {
      pill: "bg-emerald-50 text-emerald-700 ring-emerald-200",
      dot: "bg-emerald-500",
    };
  }
  if (s === "attention") {
    return {
      pill: "bg-amber-50 text-amber-800 ring-amber-200",
      dot: "bg-amber-500",
    };
  }
  return {
    pill: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-red-500",
  };
}

export default function Page() {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [photos, setPhotos] = useState<Record<string, string[]>>({});
  const [status, setStatus] = useState<Record<string, Status>>({});
  const [activePhoto, setActivePhoto] = useState<string | null>(null);

  const counts = useMemo(() => {
    const values = Object.values(status);
    return {
      ok: values.filter(v => v === "ok").length,
      attention: values.filter(v => v === "attention").length,
      urgent: values.filter(v => v === "urgent").length,
    };
  }, [status]);

  function setRowStatus(key: string, value: Status) {
    setStatus(prev => ({ ...prev, [key]: value }));
  }

  function handlePhotoUpload(key: string, files: FileList | null) {
    if (!files) return;

    const readers = Array.from(files).map(
      (file) =>
        new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        })
    );

    Promise.all(readers).then((images) => {
      setPhotos((prev) => ({
        ...prev,
        [key]: [...(prev[key] || []), ...images],
      }));
    });
  }

  return (
    <main className="min-h-screen bg-slate-100">
      {/* Top bar */}
      <div className="border-b bg-white">
        <div className="mx-auto max-w-5xl px-4 py-4 sm:py-5">
          <div className="text-center">
            <h1
              className="
                text-4xl sm:text-5xl
                font-black italic
                tracking-tight
                text-red-600
                skew-x-[-10deg]
                drop-shadow-[0_1px_0_rgba(0,0,0,0.15)]
              "
            >
              BLAZE AUTOMOTIVE
            </h1>
            <div className="mx-auto mt-2 h-[3px] w-44 bg-red-600" />
            <p className="mt-2 text-sm text-slate-600">Vehicle Inspection Report</p>
          </div>

          {/* Summary pills */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
              OK: {counts.ok}
            </span>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
              ATTENTION: {counts.attention}
            </span>
            <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 ring-1 ring-red-200">
              URGENT: {counts.urgent}
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-5xl px-4 py-4 sm:py-6">
        <div className="rounded-xl bg-white p-4 sm:p-6 shadow-sm ring-1 ring-slate-200">
          <div className="space-y-3 sm:space-y-4">
            {ROWS.map((row) => {
              const s: Status = status[row.key] || "ok";
              const styles = statusStyles(s);
              const photoCount = photos[row.key]?.length || 0;

              return (
                <div
                  key={row.key}
                  className="rounded-lg border border-slate-200 bg-white p-3 sm:p-4 shadow-[0_1px_0_rgba(15,23,42,0.04)]"
                >
                  {/* Row header */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{row.label}</div>
                      <div className="mt-1 text-xs text-slate-500">
                        Set condition + notes. Add photos if needed.
                      </div>
                    </div>

                    {/* Status + actions */}
                    <div className="flex items-center gap-2">
                      {/* Status selector */}
                      <div className="flex rounded-full bg-slate-100 p-1">
                        {(["ok", "attention", "urgent"] as Status[]).map((option) => {
                          const optStyles = statusStyles(option);
                          const active = option === s;
                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() => setRowStatus(row.key, option)}
                              className={[
                                "flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 transition",
                                active ? `${optStyles.pill} ${optStyles.pill.includes("ring-") ? "" : ""}` : "bg-transparent text-slate-600 ring-transparent hover:bg-white hover:ring-slate-200",
                              ].join(" ")}
                              title={statusLabel(option)}
                            >
                              <span className={`h-2 w-2 rounded-full ${optStyles.dot}`} />
                              <span className="hidden sm:inline">{statusLabel(option)}</span>
                              <span className="sm:hidden">{statusLabel(option).slice(0, 1)}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Photo indicator */}
                      {photoCount > 0 && (
                        <button
                          type="button"
                          className="rounded-full bg-slate-900/5 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-900/10"
                          onClick={() => setActivePhoto(photos[row.key][0])}
                          title="View photos"
                        >
                          📷 {photoCount}
                        </button>
                      )}

                      {/* Camera upload */}
                      <label
                        className="cursor-pointer rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-800"
                        title="Add photos"
                      >
                        📸 Add
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          multiple
                          className="hidden"
                          onChange={(e) => handlePhotoUpload(row.key, e.target.files)}
                        />
                      </label>
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="mt-3">
                    <input
                      className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-red-200"
                      placeholder={row.placeholder}
                      value={notes[row.key] || ""}
                      onChange={(e) => setNotes((prev) => ({ ...prev, [row.key]: e.target.value }))}
                    />
                  </div>

                  {/* Photo thumbnails */}
                  {photoCount > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {photos[row.key].map((img, i) => (
                        <button
                          key={i}
                          type="button"
                          className="group relative"
                          onClick={() => setActivePhoto(img)}
                          title="Click to enlarge"
                        >
                          <img
                            src={img}
                            className="h-16 w-16 rounded-md object-cover ring-1 ring-slate-200 group-hover:ring-slate-400"
                            alt="inspection"
                          />
                          <span className="absolute inset-0 rounded-md bg-black/0 group-hover:bg-black/5" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="mt-6 rounded-lg bg-slate-50 p-3 text-xs text-slate-600 ring-1 ring-slate-200">
            <span className="font-semibold">Disclosure:</span> This inspection is a visual and functional assessment only and is not a guarantee of future vehicle condition.
          </div>
        </div>
      </div>

      {/* Image Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setActivePhoto(null)}
        >
          <div className="max-h-[90vh] max-w-[90vw]">
            <img src={activePhoto} className="max-h-[90vh] max-w-[90vw] rounded-lg" alt="full" />
            <div className="mt-2 text-center text-xs text-white/80">Tap anywhere to close</div>
          </div>
        </div>
      )}
    </main>
  );
}

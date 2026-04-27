"use client";

import { useState } from "react";

type ShotZone = "A" | "B" | "C" | "D";

type Props = {
  shots: {
    x: number | null;
    y: number | null;
    shot_result: string | null;
    shot_zone: ShotZone | null;
  }[];
};

export default function SeasonShotHeatmap({ shots }: Props) {
  const [mapMode, setMapMode] = useState<"points" | "heat">("points");

  const validShots = shots.filter(
    (shot) => shot.x !== null && shot.y !== null
  );

  function getShotClass(result: string | null) {
    if (result === "goal") return "bg-lime-300";
    if (result === "saved") return "bg-white";
    if (result === "missed") return "bg-yellow-300";
    if (result === "blocked") return "bg-orange-500";
    return "bg-white";
  }

  return (
    <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] p-4 shadow-[0_18px_60px_rgba(0,0,0,0.35)] md:p-5">
  <div className="absolute inset-x-0 top-0 h-1 bg-teal-300/90 shadow-[0_0_18px_rgba(94,234,212,0.8)]" />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Shot map</h2>
          <p className="mt-1 text-sm text-[#dbe8ff]/50">
            Offensiv zon för valda filter
          </p>
        </div>

        <div className="inline-flex rounded-full border border-white/10 bg-white/[0.04] p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setMapMode("points")}
            className={`rounded-full px-3 py-2 ${
              mapMode === "points"
                ? "bg-cyan-300 text-slate-950"
                : "text-[#dbe8ff]/60"
            }`}
          >
            Prickar
          </button>

          <button
            type="button"
            onClick={() => setMapMode("heat")}
            className={`rounded-full px-3 py-2 ${
              mapMode === "heat"
                ? "bg-cyan-300 text-slate-950"
                : "text-[#dbe8ff]/60"
            }`}
          >
            Heatmap
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-[28px] border border-cyan-200/40 bg-[#7fb0d6]">
        <div className="relative aspect-[1/1.08] w-full overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[20%] bg-[#86b8dc]" />
          <div className="absolute inset-x-0 bottom-0 h-[22%] bg-[#7fb0d6]" />

          <div className="absolute left-[0%] top-[20%] h-[58%] w-[20%] rounded-r-[40%] bg-lime-200/40" />
          <div className="absolute right-[0%] top-[20%] h-[58%] w-[20%] rounded-l-[40%] bg-lime-200/40" />

          <div className="absolute left-[24%] top-[18%] h-[52%] w-[52%] rounded-[34%] bg-stone-400/70" />
          <div className="absolute left-[30%] top-[18%] h-[31%] w-[40%] rounded-b-[34%] bg-red-400/65" />

          <div className="absolute left-[35%] top-[14%] h-[22%] w-[30%] border-2 border-white/90 bg-blue-700/80" />
          <div className="absolute left-[43%] top-[18%] h-[5%] w-[14%] border-2 border-white/90 bg-white/25" />

          <div className="absolute left-[48%] top-[30%] text-4xl font-black text-white">
            A
          </div>
          <div className="absolute left-[49%] top-[56%] text-4xl font-black text-white">
            B
          </div>
          <div className="absolute left-[14%] top-[46%] text-4xl font-black text-white">
            C
          </div>
          <div className="absolute right-[14%] top-[46%] text-4xl font-black text-white">
            C
          </div>
          <div className="absolute left-[49%] bottom-[12%] text-4xl font-black text-white">
            D
          </div>

          {mapMode === "heat"
            ? validShots.map((shot, index) => (
                <span
                  key={`${shot.x}-${shot.y}-heat-${index}`}
                  className="pointer-events-none absolute h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-500/20 blur-xl sm:h-20 sm:w-20"
                  style={{
                    left: `${shot.x}%`,
                    top: `${shot.y}%`,
                  }}
                />
              ))
            : validShots.map((shot, index) => (
                <span
                  key={`${shot.x}-${shot.y}-${index}`}
                  title={`Zon ${shot.shot_zone ?? "-"} · ${
                    shot.shot_result ?? "-"
                  }`}
                  className={`absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.45)] ring-1 ring-black/30 sm:h-3.5 sm:w-3.5 ${getShotClass(
                    shot.shot_result
                  )}`}
                  style={{
                    left: `${shot.x}%`,
                    top: `${shot.y}%`,
                  }}
                />
              ))}

          {validShots.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center px-4 text-center text-sm text-slate-900/70">
              Inga skottpositioner matchar filtren.
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#dbe8ff]/60">
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-lime-300" />
          Mål
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-white" />
          Räddning
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-300" />
          Utanför
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
          Blockerat
        </span>
      </div>

      <p className="mt-3 text-xs text-[#dbe8ff]/40">
        Visar {validShots.length} skott med position.
      </p>
    </section>
  );
}